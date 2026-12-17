type Option = {
  one?: boolean
  immediate?: boolean
}

export const onMutation = (
  validation: () => boolean | Promise<boolean>,
  callback: () => void,
  options: Option = { one: false, immediate: false }
) => {
  const mutation = ref<MutationObserver | null>()

  const disconnect = () => {
    if (mutation.value) {
      mutation.value.disconnect()
      mutation.value = null
    }
  }

  const proxyCallback = async () => {
    if (await validation()) {
      callback()
      if (options.one) {
        disconnect()
      }
    }
  }

  onClientMounted(() => {
    mutation.value = new MutationObserver(proxyCallback)
    mutation.value.observe(document.body, {
      childList: true,
      subtree: true,
    })
    if (options.immediate) {
      callback()
    }
  })

  onClientUnmounted(disconnect)
}
