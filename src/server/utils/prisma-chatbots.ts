import { PrismaClient } from '~~/prisma-chatbot-db/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const connectionString = process.env.NUXT_APP_CHATBOT_PROMPT_DB

export const isChatbotDbEnabled = !!connectionString

if (!isChatbotDbEnabled) {
  console.warn('[chatbot] NUXT_APP_CHATBOT_PROMPT_DB is not set — agents/chatbots are disabled')
}

const globalForPrisma = globalThis as unknown as {
  chatbotPrisma: PrismaClient | undefined
}

const getClient = (): PrismaClient => {
  if (globalForPrisma.chatbotPrisma) return globalForPrisma.chatbotPrisma
  if (!connectionString) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Chatbot database is not configured',
    })
  }
  const adapter = new PrismaPg({ connectionString })
  const client = new PrismaClient({ adapter })
  globalForPrisma.chatbotPrisma = client
  return client
}

// Lazy client: only instantiated on first use, so the app can start without the chatbot DB.
export const chatbotPrisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === 'function' ? value.bind(client) : value
  },
})
