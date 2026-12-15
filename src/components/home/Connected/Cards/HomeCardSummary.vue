<script setup lang="ts">
import type HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
import ContentExpandable from '~/components/base/ContentExpandable.vue'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { onMutation } from '~/composables/onMutation'
import type { AsyncDataRequestStatus } from '#app'
import useUsersStore from '~/stores/useUsers'
import { delay } from 'es-toolkit'

const usersStore = useUsersStore()
const status = ref<AsyncDataRequestStatus>('pending')

const PROMPT = `
You are a web content summarization assistant.

Based on the text provided, write a short summary of the content in 3 to 5 items maximum.
Each item should be short, clear, and summarize one important news item or fact.
Keep the tone simple and factual.

Format requirements:
- Use HTML only.
- Return a bullet list using <ul><li>...</li></ul>.
- One sentence per item.
- No introduction, no conclusion, no text outside HTML.

Example output:
<ul>
  <li>[Person A] receives an award for their thesis work.</li>
  <li>[Person B] wins a best paper award at a major conference.</li>
  <li>[Project C] highlights key challenges in its research field.</li>
  <li>[Author D] publishes a new book on artificial intelligence.</li>
  <li>[Artist E] presents a robotic performance.</li>
</ul>

Text to summarize:
`

const skeletonSummary = `
<ul>
  <li>[Person A] receives an award for their thesis work.</li>
  <li>[Person B] wins a best paper award at a major conference.</li>
  <li>[Project C] highlights key challenges in its research field.</li>
  <li>[Author D] publishes a new book on artificial intelligence.</li>
  <li>[Artist E] presents a robotic performance.</li>
</ul>
`

const DEFAULT_ENDPOINT = useRuntimeConfig().public.appChatbotBackend || '/api/chat-lg-stream'
const summary = ref<string>('')

const fetchSummary = async () => {
  status.value = 'pending'

  const content = Array.from(
    document.querySelectorAll('.home-contents > .contents:not(.ignore-summary)')
  )
    .map((el: HTMLElement) => el.innerText.trim())
    .filter((v) => !!v)
    .join('\n-----\n')
  const accessToken = usersStore.accessToken

  try {
    const response: ReadableStream = await $fetch(DEFAULT_ENDPOINT, {
      method: 'POST',
      body: {
        messages: [{ role: 'system', text: `${PROMPT}${content}` }],
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      responseType: 'stream',
    })

    const reader = response.getReader()
    const decoder = new TextDecoder()

    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += decoder.decode(value, { stream: true })

      const events = buffer.split('\n\n')
      buffer = events.pop() || ''

      for (const event of events) {
        const line = event.split('\n').find((line) => line.startsWith('data: '))

        if (!line) continue

        const data = JSON.parse(line.slice(6))

        summary.value += data.text
        sessionStorage.setItem('SUMMARY_HOME', summary.value)

        if (data.is_done) {
          status.value = 'success'
        }
      }
    }
    sessionStorage.setItem('SUMMARY_HOME', summary.value)
    status.value = 'success'
  } catch (err) {
    console.error(err)
    status.value = 'error'
  }
}

if (import.meta.client) {
  const summarySession = sessionStorage.getItem('SUMMARY_HOME')

  if (summarySession) {
    summary.value = summarySession
    status.value = 'success'
  } else {
    onMutation(
      () => {
        const homeContent = document.querySelector('.home-contents')
        if (!homeContent || homeContent.childElementCount === 0) {
          return false
        }
        return homeContent.querySelectorAll('.contents.skeletons:not(.ignore-summary)').length === 0
      },
      () => delay(200).then(fetchSummary),
      {
        one: true,
        immediate: true,
      }
    )
  }
}
</script>

<template>
  <FetchLoader :status="status" only-error skeleton class="ignore-summary">
    <HomeCardPreview
      :title="$t('home.cards.summary')"
      :help="$t('home.cards.summary-help')"
      icon="SparklingFill"
    >
      <template #content>
        <div class="ia-summary">
          <ContentExpandable
            class="skeletons-background"
            :description="status === 'success' ? summary : skeletonSummary"
            :height-limit="100"
          />
        </div>
      </template>
    </HomeCardPreview>
  </FetchLoader>
</template>

<style lang="scss" scoped>
.ia-summary {
  padding: 0 1rem;
  border-radius: 10px;
  font-style: italic;

  ul,
  ol {
    list-style: inside !important;
  }
}
</style>
