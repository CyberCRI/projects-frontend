import { chatbotPrisma, isChatbotDbEnabled } from '../utils/prisma-chatbots'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('close', async () => {
    if (isChatbotDbEnabled) await chatbotPrisma.$disconnect()
  })
})
