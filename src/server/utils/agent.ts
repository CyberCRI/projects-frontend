import type { AgentType } from '~~/prisma-chatbot-db/generated/prisma/enums'
import { sendRequestError } from '~/server/utils/error'
import { AgentTypeStrings } from '~/models/agent.model'
import type { AgentModel } from '~/models/agent.model'

export const isAgentType = (value: unknown): value is AgentType => {
  return AgentTypeStrings.includes(value as AgentType)
}

export const getAgentType = (value: unknown): AgentType => {
  if (isAgentType(value)) {
    return value
  }
  return undefined
}

export const checkAgentType = (value: unknown): AgentType => {
  if (!isAgentType(value)) {
    sendRequestError(400, 'invalid agentType value')
  }
  return value as AgentType
}

export const isAgentId = (value: unknown): value is AgentModel['id'] => {
  const agentId = parseInt((value || '').toString())
  return !isNaN(agentId)
}

export const checkAgentId = (value: unknown): AgentModel['id'] => {
  if (!isAgentId(value)) {
    sendRequestError(400, 'Wrong agentId value')
  }
  return parseInt(value.toString()) as AgentModel['id']
}
