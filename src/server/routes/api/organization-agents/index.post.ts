import checkAdminRights from '@/server/utils/check-admin-rights.js'
import { checkAgentId, checkAgentType } from '~/server/utils/agent'

export default defineLazyEventHandler(() => {
  const { appApiOrgCode } = useRuntimeConfig().public
  return defineEventHandler(async (event) => {
    await checkAdminRights(event)
    const body = await readBody(event)

    const agentId = checkAgentId(body.agentId)
    const agentType = checkAgentType(body.agentType)

    const result = await chatbotPrisma.$transaction(async (tx) => {
      const organizationAgent = await tx.organizationAgent.findFirst({
        where: { orgCode: appApiOrgCode },
      })

      if (agentId === 0) {
        await tx.organizationAgent.deleteMany({
          where: { orgCode: appApiOrgCode },
        })
        return null
      }

      if (organizationAgent?.id) {
        return await tx.organizationAgent.update({
          data: { ...organizationAgent, agentId, orgCode: appApiOrgCode },
          where: { id: organizationAgent.id },
        })
      }
      return await tx.organizationAgent.create({
        data: { agentId, orgCode: appApiOrgCode, agentType },
      })
    })

    return result
  })
})
