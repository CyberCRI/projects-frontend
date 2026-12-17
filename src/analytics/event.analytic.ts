import type { TitledRefInput, GroupRefInput } from '~/analytics/payload'
import { groupRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

// No content: event id and title, and parent group if any
const toPayload = (event: TitledRefInput, group?: GroupRefInput | null) => ({
  event: titleRef(event),
  group: group ? groupRef(group) : null,
})

export default {
  /** "Create event" analytic event */
  create(event: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('create_event', toPayload(event, group))
  },
  /** "Update event" analytic event */
  update(event: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('update_event', toPayload(event, group))
  },
  /** "Delete event" analytic event */
  delete(event: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('delete_event', toPayload(event, group))
  },
}
