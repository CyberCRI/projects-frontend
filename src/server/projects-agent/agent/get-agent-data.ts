import type { AgentWhereUniqueInput } from '~~/prisma-chatbot-db/generated/prisma/models'
import { dangerouslyDecryptApiKey } from '~/server/utils/mcp-utils'

const runtimeConfig = useRuntimeConfig()
const { appApiOrgCode } = runtimeConfig.public

export default async function getAgentData(where: AgentWhereUniqueInput) {
  const agentData = await chatbotPrisma.agent.findUnique({
    where: {
      orgCode: appApiOrgCode,
      ...where,
    },
    include: {
      promptContent: {
        include: { prompt: true },
      },
      skillContents: {
        include: { skillContent: { include: { skill: true } } },
      },
      documents: true,
      mcps: true,
    },
  })
  ;(agentData.mcps || []).map(dangerouslyDecryptApiKey)
  return agentData
}
