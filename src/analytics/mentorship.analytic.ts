import analytics from '~/analytics'

export interface MentorshipSkillRef {
  id?: number | null
  // skill tag title, not free text
  title?: string | null
}

const skillRef = (skill?: MentorshipSkillRef | null) => ({
  id: skill?.id ?? null,
  title: skill?.title ?? null,
})

export default {
  /**
   * "Ask mentorship" analytic event (no message content)
   * @param skill skill the user asks mentoring for
   * @param mentorId user id of the mentor
   */
  ask(skill: MentorshipSkillRef, mentorId?: string | number | null): void {
    analytics.track('ask_mentorship', { skill: skillRef(skill), mentor: { id: mentorId ?? null } })
  },
}
