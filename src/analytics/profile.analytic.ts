import type { TitledRefInput } from '~/analytics/payload'
import { titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

// Never send profile field values: only which part of the profile changed
export type ProfileSection = 'general' | 'bio' | 'picture' | 'privacy' | 'notifications' | 'account'

type SkillRef = { id?: number | null; tag?: { id?: number | null; title?: string | null } | null }

const skillPayload = (skill: SkillRef) => ({
  skill: { id: skill?.id ?? null },
  tag: { id: skill?.tag?.id ?? null, title: skill?.tag?.title ?? null },
})

export default {
  /**
   * "Update profile" analytic event
   * @param section which part of the profile changed
   */
  update(section: ProfileSection): void {
    analytics.track('update_profile', { section })
  },
  /** "Remove profile picture" analytic event */
  removePicture(): void {
    analytics.track('remove_profile_picture', {})
  },
  /** "Add skill" analytic event */
  addSkill(skill: SkillRef): void {
    analytics.track('add_skill', skillPayload(skill))
  },
  /** "Update skill" analytic event */
  updateSkill(skill: SkillRef): void {
    analytics.track('update_skill', skillPayload(skill))
  },
  /** "Remove skill" analytic event */
  removeSkill(skill: SkillRef): void {
    analytics.track('remove_skill', skillPayload(skill))
  },
  /**
   * "Profile resource" analytic events (files and links on the user profile)
   * @param kind 'file' | 'link'
   * @param action 'add' | 'update' | 'remove'
   * @param attachment id and title only
   */
  resource(
    kind: 'file' | 'link',
    action: 'add' | 'update' | 'remove',
    attachment: TitledRefInput
  ): void {
    analytics.track(`${action}_profile_${kind}`, { attachment: titleRef(attachment) })
  },
}
