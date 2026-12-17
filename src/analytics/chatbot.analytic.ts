import analytics from '~/analytics'

// Metadata only: never send chatbot messages or responses to Mixpanel
export interface ChatbotMessageAnalytic {
  conversationId?: string | null
  length: number
}

export default {
  open: () => {
    analytics.track('chatbot_open', {})
  },
  close: () => {
    analytics.track('chatbot_close', {})
  },

  send: ({ conversationId, length }: ChatbotMessageAnalytic) => {
    analytics.track('chatbot_send_message', { conversationId: conversationId ?? null, length })
  },

  receive: ({ conversationId, length }: ChatbotMessageAnalytic) => {
    analytics.track('chatbot_get_response', { conversationId: conversationId ?? null, length })
  },

  error: (error: string | Error) => {
    analytics.track('chatbot_error', {
      error: typeof error === 'string' ? error : error?.message || String(error),
    })
  },
}
