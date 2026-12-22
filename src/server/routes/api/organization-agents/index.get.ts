import { getUser } from '@/server/utils/check-admin-rights.js'
import { getAgentType } from '~/server/utils/agent'
export default defineLazyEventHandler(() => {
  const { appApiOrgCode } = useRuntimeConfig().public

  return defineEventHandler(async (event) => {
    const withLastConversation = !!getQuery(event)?.withLastConversation
    const agentType = getAgentType(getQuery(event)?.agentType)

    if (withLastConversation && !agentType) {
      sendRequestError(400, 'You need to specified agentType')
    }

    const user = await getUser(event)
    if (!user) {
      sendRequestError(401, 'Unauthorized')
    }

    const organizationAgents = await chatbotPrisma.organizationAgent.findMany({
      where: { orgCode: appApiOrgCode, agentType },
      include: {
        agent: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            startMessage: true,
            useProfileData: true,
            isEnabled: true,
          },
        },
      },
    })

    if (!withLastConversation && !agentType) {
      return { organizationAgents, organizationAgent: null, lastConversation: null }
    }

    let lastConversation = null
    const organizationAgent = organizationAgents[0]
    if (withLastConversation && organizationAgent?.agent) {
      lastConversation = await chatbotPrisma.conversation.findFirst({
        where: {
          organizationCode: appApiOrgCode,
          userId: user.id,
          agentId: organizationAgent.agent.id,
        },
        include: { messages: { orderBy: { position: 'desc' } } },
        orderBy: { lastActiveAt: 'desc' },
      })
    }
    return { organizationAgent, organizationAgents, lastConversation }
  })
})
