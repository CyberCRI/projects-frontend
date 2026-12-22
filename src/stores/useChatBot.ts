import useUsersStore from '~/stores/useUsers'
import { defineStore } from 'pinia'

export const useChatBot = defineStore('useChatBot', () => {
  const { stateModal, openModal, closeModal } = useModal(false)
  const tempConversation = ref<string | null>(null)

  const usersStore = useUsersStore()

  const openWithConversation = (message: string) => {
    openModal()
    tempConversation.value = message
  }

  const cleanConversation = () => {
    tempConversation.value = null
  }

  const chatBotEnabled = computed(() => {
    const route = useRoute()
    const isAgentPage = route.name === 'AgentPage'
    return !!useRuntimeConfig().public.appChatbotEnabled && usersStore.isConnected && !isAgentPage
  })

  return {
    isOpened: stateModal,
    openChat: openModal,
    closeChat: closeModal,
    openWithConversation,
    cleanConversation,
    chatBotEnabled,
    tempConversation,
  }
})
