import useOrganizationsStore from '~/stores/useOrganizations'
import useUsersStore from '~/stores/useUsers'

/**
 * check if current orga have chatbot enabled
 *
 * @function
 * @name haveChatBot
 * @kind variable
 * @returns {globalThis.ComputedRef<string>}
 * @exports
 */
export const haveChatBot = () => {
  const runtime = useRuntimeConfig()
  const usersStore = useUsersStore()
  const organizationStore = useOrganizationsStore()

  const asChatBot = computed(() => {
    return (
      runtime.public.appChatbotEnabled &&
      usersStore.isConnected &&
      (runtime.public.appChatbotEnabled ||
        (organizationStore.current?.chat_button_text && organizationStore.current?.chat_url))
    )
  })

  return asChatBot
}
