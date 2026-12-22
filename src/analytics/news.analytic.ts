import type { TitledRefInput, GroupRefInput } from '~/analytics/payload'
import { groupRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

// No content: news id and title, and parent group if any
const toPayload = (news: TitledRefInput, group?: GroupRefInput | null) => ({
  news: titleRef(news),
  group: group ? groupRef(group) : null,
})

export default {
  /** "Create news" analytic event */
  create(news: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('create_news', toPayload(news, group))
  },
  /** "Update news" analytic event */
  update(news: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('update_news', toPayload(news, group))
  },
  /** "Delete news" analytic event */
  delete(news: TitledRefInput, group?: GroupRefInput | null): void {
    analytics.track('delete_news', toPayload(news, group))
  },
}
