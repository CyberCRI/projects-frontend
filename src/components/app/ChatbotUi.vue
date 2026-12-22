<script setup>
import { usePermissions } from '~/composables/usePermissions/usePermissions'
import { useChatBot } from '~/stores/useChatBot'
import useUsersStore from '@/stores/useUsers'
// import { shuffle } from 'es-toolkit'
import analytics from '@/analytics'
import 'deep-chat'

const { isAdmin } = usePermissions()

const { t } = useI18n()
const router = useRouter()
const props = defineProps({
  contextMessages: { type: Array, default: () => [] },
  endpoint: { type: String, required: true },
  startMessage: { type: String, default: '' },
  history: { type: Array, default: () => [] },
  // Beware : it in fact threadId
  // TODO: rename when legacy (non langchain) agent code will be removed
  conversationId: { type: String, default: null },
  agentSlug: { type: String, default: null },
  realConversationId: { type: String, default: null },
})

const emit = defineEmits([
  'close',
  'start-conversation',
  'conversation-restarted',
  'new-message',
  'on-component-render',
])

const IS_STREAMED = ref(!useRuntimeConfig().public.appChatbotWithoutStream)
const CHAT_ENDPOINT = ref(props.endpoint)
const connectOptions = {
  // url: IS_STREAMED.value ? '/api/chat-stream' : '/api/chat',
  url: CHAT_ENDPOINT.value,
  stream: IS_STREAMED.value,
}
const usersStore = useUsersStore()
const accessToken = usersStore.accessToken

if (accessToken) {
  connectOptions.headers = {
    authorization: `Bearer ${accessToken}`,
  }
}

const chatStyle = ref({
  border: '0 none',
  'flex-grow': '1',
  display: 'flex',
  'flex-direction': 'column',
  'justify-content': 'stretch',
  height: '100%',
  width: '100%',
})

const conversationId = ref(props.conversationId)

const liveMessages = ref([]) // new message e.g not in history yet

const chatBox = useTemplateRef('deep-chat')

// elicitations
const ELICITATION_PLACEHOLDER = '…'
const pendingElicitation = ref(null)
const pendingElicitationAnswer = ref(null)

const answerElicitation = async (responses) => {
  // responses = { [requestKey]: { action, content? } }
  const interruptId = pendingElicitation.value.elicitations[0].id // TODO multiple
  pendingElicitationAnswer.value = { [interruptId]: responses }
  pendingElicitation.value = null

  // Let Vue flush the DOM update caused by pendingElicitation = null before
  // deep-chat submits. Otherwise a deep-chat re-render can swap the view
  // between the submit and the streamed reply.
  await nextTick()

  // Re-read the ref at call time. Don't hold a reference taken before the
  // flush, because deep-chat replaces `submitUserMessage` on re-render.
  chatBox.value?.submitUserMessage({ text: ELICITATION_PLACEHOLDER }) // ignored by the interceptor, bubble hidden in onMessage
}

// const CONVERSATION_LIMIT = 50
const addToConversation = (...args) => {
  liveMessages.value.push(...args)
  // TODO: clamp history + liveMessage
  // clamp to last x messages
  // if (history.value.length > CONVERSATION_LIMIT) {
  //   history.value.splice(0, conversation.value.length - CONVERSATION_LIMIT)
  // }
}

// NOT reactive on purpose : only recompute when deep-chat is rerender
// to circumvent issue with history and new message rendering
// (and still preserve chat messages when switching lang)
const conversation = () => {
  const res = [...props.history, ...liveMessages.value]
  return res
}

const startMessage = computed(() => ({
  role: 'assistant',
  text: props.startMessage,
}))

const welcoming = computed(() => (props.startMessage ? [startMessage.value] : []))

const conversationStarted = ref(!!props.history?.length)
// TODO this is a bit hackish/brittle
if (!conversationStarted.value) {
  liveMessages.value = welcoming.value
}

const requestInterceptor = (requestDetails) => {
  console.log('requestInterceptor', requestDetails)
  // Elicitation answer: send it as-is, without touching history/conversation state
  if (pendingElicitationAnswer.value) {
    requestDetails.body = {
      conversationId: conversationId.value,
      elicitationResponses: pendingElicitationAnswer.value,
    }
    pendingElicitationAnswer.value = null
    return requestDetails
  }

  // Normal message
  const requestMessage = [requestDetails.body.messages[requestDetails.body.messages.length - 1]]
  const allMessages = conversationStarted.value
    ? requestMessage
    : [...props.contextMessages, ...welcoming.value, ...requestMessage] // initial request has also context messages
  conversationStarted.value = true
  addToConversation(...requestMessage)
  requestDetails.body.messages = allMessages
  requestDetails.body.conversationId = conversationId.value
  analytics.chatbot.send({
    conversationId: conversationId.value,
    length: requestMessage[0]?.text?.length ?? 0,
  })
  return requestDetails
}

const spinner = `
<svg
    class="loader-simple"
    width="20"
    height="20"
    viewBox="0 0 99 99"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
  <defs>
        <style type="text/css"><![CDATA[
            @-webkit-keyframes spin {textInputOptions
              from {
                -webkit-transform: rotate(0deg)
              }
              to {
                -webkit-transform: rotate(-359deg)
              }
            }
            @keyframes spin {
              from {
                transform: rotate(0deg)
              }
              to {
                transform: rotate(-359deg)
              }
            }
            svg {
                -webkit-transform-origin: 50% 50%;
                -webkit-animation: spin 1.5s linear infinite;
                -webkit-backface-visibility: hidden;
                animation: spin 1.5s linear infinite;
            }
        ]]></style>
    </defs>
    <path
      d="M21.2998 81.9326C26.0817 86.0995 31.8631 89.2684 38.4025 91.0206C61.3415 97.1671 84.92 83.554 91.0665 60.615C91.0872 60.5377 91.125 60.4693 91.1746 60.413C91.8385 57.8685 92.2752 55.2322 92.4616 52.5271C92.5756 50.8742 93.9078 49.5266 95.5647 49.5266C97.2215 49.5266 98.5742 50.8732 98.4743 52.5271C96.924 78.1917 75.6191 98.5266 49.5647 98.5266C37.7559 98.5266 26.9228 94.3494 18.4623 87.3919C14.368 84.032 10.8729 80.047 8.08485 75.6235C1.05722 64.4738 -1.47882 50.5382 2.20133 36.8037C8.9447 11.637 34.1008 -3.67888 59.2922 1.46613C60.9155 1.79768 61.8662 3.45281 61.4374 5.05321C61.0085 6.6536 59.3621 7.5917 57.736 7.27394C55.0744 6.75383 52.4145 6.49328 49.7845 6.47604C49.7181 6.50843 49.6434 6.52661 49.5647 6.52661C25.8164 6.52661 6.56469 25.7784 6.56469 49.5266C6.56469 62.4546 12.2699 74.0501 21.2998 81.9326Z"
      fill="#00DBA7"
    />
  </svg>`

const spinnerMD = `![](data:image/svg+xml;base64,${btoa(spinner)}) `
// to handle 'meta' messages get replaced by next message
let replacedByNext = false
// last token contain whole message ONLY with opeanai, let's manually fix this
let responseMessageAcc = ''
// "mcp_projects_search" -> "projects search"
const humanizeToolName = (name = '') =>
  name
    .replace(/^mcp[_-]/i, '')
    .replace(/[_-]+/g, ' ')
    .trim()

const statusLabel = (response) => {
  // legacy events (no phase): translated key
  if (!response.phase) return t(`chatbot.${response.text}`)
  if (response.status === 'error') return t('chatbot.status.tool_error')
  switch (response.phase) {
    case 'retrieval':
      return t('chatbot.status.searching_docs')
    case 'skill':
      return t('chatbot.status.loading_skill')
    case 'tool':
      return t('chatbot.status.using_tool', { tool: humanizeToolName(response.toolName) })
    default:
      return t('chatbot.status.thinking')
  }
}

const responseInterceptor = (response) => {
  // console.log('ChatBotDrawer responseInterceptor', response)
  if (response.role === 'meta') {
    let text = spinnerMD + '*' + statusLabel(response) + '*'
    if (!response.phase && response.text_extra) text += ` ${response.text_extra}`
    replacedByNext = true
    return {
      text,
      role: 'meta',
      overwrite: true,
    }
  }

  // elicititation
  if (response.role === 'elicitations') {
    pendingElicitation.value = response
    // the "fetching data" meta bubble is stale now: the run is paused, hide it
    if (replacedByNext) {
      nextTick(() => {
        const bubbles = chatBox.value?.shadowRoot?.querySelectorAll('.outer-message-container')
        const last = bubbles?.[bubbles.length - 1]
        if (last) last.style.display = 'none'
      })
    }
    // Not a real message: don't store it, and don't let it overwrite/keep
    // the previous meta bubble state for the resumed stream
    replacedByNext = false
    responseMessageAcc = ''
    conversationId.value = response.conversationId
    return { ...response, overwrite: false }
  }

  if (!IS_STREAMED.value || response.is_done) {
    // only add complete response, not individual chunks, to live messages
    const text = IS_STREAMED.value ? response.done_text || responseMessageAcc : response.text
    addToConversation({
      role: 'assistant',
      text,
    })
    analytics.chatbot.receive({
      conversationId: response.conversationId,
      length: text?.length ?? 0,
    })
    // reset accumulator
    responseMessageAcc = ''
  }
  // console.log('Updated conversation', response.conversationId)
  conversationId.value = response.conversationId

  // reset accumulator is last message is replaceable (tool message), else accumulate tokens
  if (replacedByNext) responseMessageAcc = response.text || ''
  else responseMessageAcc += response.text

  // no way to know when a true message begin, so just assume next is not overwrite
  // BUT if first message is empty text, it mess up replaceByNext...
  const overwrite = replacedByNext
  if (response.text) replacedByNext = false

  return { ...response, overwrite }
}

const placeholderText = computed(() => t('chatbot.input-placeholder'))

const htmlWrappers = ref({
  default: `
    <div class="my-wrap" onclick="window.handleChatClick(event)">
      <span class="html-wrapper"></span>
    </div>`,
})

const textInputOptions = computed(() => ({
  placeholder: { text: placeholderText.value },
  styles: {
    container: {
      padding: '10px',
      'font-size': '1em',
      'box-sizing': 'border-box',
      width: '100%',
      'border-radius': '6px', // '$border-radius-s',
      background: '#FFF', //'$white',
      border: '1px solid #bdbdbd', // '$border-width-s solid $light-gray',
      color: '#000', // $black
    },
  },
}))

const submitButtonStyles = ref({
  submit: {
    container: {
      default: {
        padding: '10px',
        'aspect-ratio': '1',
        fill: 'white',
        backgroundColor: '#1d727c',
        filter: '',
        cursor: 'pointer',
      },
    },
    svg: {
      styles: {
        default: {
          borderRadiux: '8px',
          backgroundColor: '#1d727c',
          color: 'white',
          filter: 'saturate(100%)',
        },
      },
      content: `<svg
        ref="svgIcon"
        viewBox="-4 -4 30 30"
        xmlns="http://www.w3.org/2000/svg"><path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.2L4 17.2V4H20V16Z" /></svg>`,
    },
  },
  disabled: {
    container: {
      default: {
        backgroundColor: '#1d727c',
        filter: 'saturate(0%) brightness(2)',
        cursor: 'default',
      },
    },
    svg: {
      styles: {
        default: {
          backgroundColor: '#1d727c',
          cursor: 'default',
          filter: '',
        },
      },
    },
  },
})

const messageStyles = computed(() => {
  const botStyles = {
    bubble: {
      background: '#f1f1f1', // '$almost-white'
      color: '#000',
    },
  }
  return {
    default: {
      shared: {
        bubble: {
          'font-size': '1rem',
          padding: '1rem',
        },
        outerContainer: {
          padding: '0',
        },
        innerContainer: {
          padding: '0',
          width: 'auto',
        },
      },
      user: {
        bubble: {
          background: '#1d727c', // '$primary-dark'
          color: '#fff',
        },
      },
      assistant: botStyles,
      ai: botStyles,
      meta: botStyles,
    },
  }
})

const handleChatClick = (evt) => {
  // short-circuit target blank for internal links in chatbot messages
  if (evt.target.tagName === 'A') {
    const href = evt.target.getAttribute('href')
    if (!href) return
    const origin = window.location.origin
    if ((!href.startsWith('http') || href.startsWith(origin)) && !href.startsWith('email:')) {
      evt.preventDefault()
      // strip origin otherwise router append url to current path instead of replacing
      const cleanHref = href.replace(new RegExp('^' + origin), '')
      router.push({ path: cleanHref })
      emit('close')
    }
  }
}

if (window && !window.handleChatClick) {
  window.handleChatClick = handleChatClick
}

const remarkableOptions = ref({ linkify: true, linkTarget: '_blank' })

const resetConversation = () => {
  conversationStarted.value = false
  liveMessages.value = welcoming.value
}

const resetChat = () => {
  resetConversation()
  conversationId.value = null
  emit('conversation-restarted', {})
}

function scrollToBottom() {
  chatBox.value?.scrollToBottom()
}

function onMessage(event) {
  // hide the technical placeholder user bubble sent to answer an elicitation
  if (event?.message?.role === 'user' && event.message.text === ELICITATION_PLACEHOLDER) {
    nextTick(() => {
      const bubbles = chatBox.value?.shadowRoot?.querySelectorAll('.outer-message-container')
      const last = bubbles?.[bubbles.length - 1]
      if (last) last.style.display = 'none'
    })
  }
  emit('new-message', event)
  nextTick(scrollToBottom)
}

function submitUserMessage(message) {
  chatBox.value?.submitUserMessage({ text: message })
}

defineExpose({ resetChat, scrollToBottom, submitUserMessage })

watch(
  () => conversationStarted.value,
  (neo, old) => {
    if (neo != old) {
      // conversation was reset
      emit('start-conversation')
    }
  }
)

function onComponentRender() {
  emit('on-component-render')
}

watch(
  () => chatBox.value,
  (neo, old) => {
    if (neo && !old) {
      neo.requestInterceptor = requestInterceptor
      neo.responseInterceptor = responseInterceptor
      neo.htmlWrappers = htmlWrappers.value
      neo.onMessage = onMessage
      neo.onComponentRender = onComponentRender
    }
  }
)

watchEffect(() => {
  if (chatBox.value) {
    chatBox.value.setPlaceholderText(placeholderText.value)
  }
})

const showConfirmRestart = ref(false)
const confirmRestart = () => {
  resetChat()
  showConfirmRestart.value = false
}

const cancelRestart = () => {
  showConfirmRestart.value = false
}

const chatMessages = ref(conversation())
const { locale } = useNuxtI18n()
watch(
  () => locale.value,
  (neo, old) => {
    if (neo != old) {
      if (!conversationStarted.value) {
        liveMessages.value = welcoming.value
      }
      chatMessages.value = conversation()
    }
  }
)

const isExporting = ref(false)
async function exportConversation() {
  let headers = {}
  const accessToken = usersStore.accessToken // localStorage?.getItem('ACCESS_TOKEN')
  if (accessToken) headers = { Authorization: `Bearer ${accessToken}` }
  isExporting.value = true
  const url = props.realConversationId
    ? `/api/chatbot/${props.agentSlug}/export/${props.realConversationId}`
    : `/api/chatbot/${props.agentSlug}/export/`
  try {
    const jsonData = await $fetch(url, { headers })
    const filename = `conversation-${new Date().toISOString()}.json`
    // Create a Blob from the JSON data
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
      type: 'application/json',
    })
    // Create a download link
    const downloadUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename

    // Trigger the download
    document.body.appendChild(link)
    link.click()

    // Cleanup
    document.body.removeChild(link)
    URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    console.error('Error downloading data:', error)
    throw error
  } finally {
    isExporting.value = false
  }
}

watch(pendingElicitation, (pending) => {
  const root = chatBox.value?.shadowRoot
  const input = root?.querySelector('#input')
  if (input) input.style.display = pending ? 'none' : ''
})

const chatBotStore = useChatBot()
watch(
  () => chatBotStore.tempConversation,
  (newConversation) => {
    if (!newConversation) {
      return
    }

    resetConversation()
    chatBox.value?.submitUserMessage({ text: newConversation })
    chatBotStore.cleanConversation()
  }
)
</script>

<template>
  <deep-chat
    ref="deep-chat"
    :textInput="textInputOptions"
    :history="chatMessages"
    :style="chatStyle"
    :connect="connectOptions"
    :avatars="true"
    :submitButtonStyles="submitButtonStyles"
    :messageStyles="messageStyles"
    :stream="IS_STREAMED"
    :remarkable="remarkableOptions"
    :customButtons="customButtons"
    auxiliaryStyle="
        a {
          color: #1d727c;
          text-decoration: none;
          font-weight: bold;
        }
        a:hover {
          text-decoration: underline !important;
        }
        .html-wrapper img {
          max-width: 8rem;
          max-height: 8rem;
          border-radius: .5rem;
        }
        h1,h2,h3,h4,h5,h6 {
          line-height: 1.3;
        }
      "
  >
    <div style="display: none">
      <slot />
    </div>
  </deep-chat>

  <div v-if="pendingElicitation" class="eliciation-form">
    <ElicitationForm
      :elicitation="pendingElicitation"
      @elicitation-canceled="answerElicitation"
      @elicitation-answered="answerElicitation"
      @elicitation-declined="answerElicitation"
    />
  </div>
  <div class="action-bar">
    <LpiButton
      v-if="agentSlug && isAdmin"
      class="action-button"
      secondary
      :disabled="isExporting"
      :btn-icon="isExporting ? 'LoaderSimple' : 'Archive'"
      :label="$t('chatbot.export')"
      @click.prevent="exportConversation"
    />
    <LpiButton
      class="action-button"
      secondary
      btn-icon="RestartLeft"
      :disabled="!conversationStarted"
      :label="$t('chatbot.restart')"
      @click.prevent="showConfirmRestart = true"
    />
  </div>
  <ConfirmModal
    v-if="showConfirmRestart"
    :title="$t('agents.confirm-restart-title')"
    :content="$t('agents.confirm-restart-content')"
    :cancel-button-label="$t('common.no')"
    :confirm-button-label="$t('common.yes')"
    @cancel="cancelRestart"
    @confirm="confirmRestart"
  />
</template>
<style lang="scss" scoped>
@use '~/design/scss/variables';

.action-bar {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-bottom: 1em;
}

.prompt-suggestion ~ .prompt-suggestion {
  margin-left: 8px;
}

.prompt-suggestion {
  display: inline-flex;
  align-items: center;
  gap: 1em;

  .icon {
    width: 1em;
    height: 1em;
    vertical-align: middle;
    fill: #666;
  }
}
</style>
