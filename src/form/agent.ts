import type { OrganizationAgentForm } from '~/models/agent.model'

export const defaultOrganizationAgentForm = (): OrganizationAgentForm => {
  return {
    HomeSummary: null,
    SideAssistant: null,
  }
}
export const useOrganizationAgentForm = (config = {}) => {
  return useForm({ default: defaultOrganizationAgentForm(), ...config })
}
