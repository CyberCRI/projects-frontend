import type { TitledRefInput, GroupRefInput } from '~/analytics/payload'
import { groupRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

// No content: instruction id and title, and parent group if any
const toPayload = (instruction: TitledRefInput, group?: GroupRefInput | null) => ({
  instruction: titleRef(instruction),
  group: group ? groupRef(group) : null,
})

export default {
  /** "Create instruction" analytic event */
  create(instruction: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('create_instruction', toPayload(instruction, group))
  },
  /** "Update instruction" analytic event */
  update(instruction: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('update_instruction', toPayload(instruction, group))
  },
  /** "Delete instruction" analytic event */
  delete(instruction: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('delete_instruction', toPayload(instruction, group))
  },
}
