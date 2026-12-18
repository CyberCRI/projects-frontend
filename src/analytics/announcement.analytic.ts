import type { AnnouncementModel } from 'shared-projects-frontend/models'
import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

type AnnouncementRef = Pick<AnnouncementModel, 'id'> & { title?: string | null }

export interface Announcement {
  project: ProjectRefAnalytic
  announcement: AnnouncementRef
}

// No description: announcement id and title, and parent project
const toPayload = ({ project, announcement }: Announcement) => ({
  project: projectRef(project),
  announcement: titleRef(announcement),
})

export default {
  /**
   * "Add announcement" analytic event
   * @param announcement
   */
  addAnnouncement(announcement: Announcement): void {
    analytics.track('add_announcement', toPayload(announcement))
  },
  /**
   * "Update announcement" analytic event
   * @param announcement
   */
  updateAnnouncement(announcement: Announcement): void {
    analytics.track('update_announcement', toPayload(announcement))
  },
  /**
   * "Remove announcement" analytic event
   * @param announcement
   */
  removeAnnouncement(announcement: Announcement): void {
    analytics.track('remove_announcement', toPayload(announcement))
  },
  /**
   * "Announcement apply form opened" analytic event
   * @param announcement
   */
  applyFormAnnouncement(announcement: Announcement): void {
    analytics.track('apply_form_announcement', toPayload(announcement))
  },
  /**
   * "Apply announcement project" analytic event (application sent)
   * @param announcement
   */
  applyAnnouncementProject(announcement: Announcement): void {
    analytics.track('apply_announcement_project', toPayload(announcement))
  },
}
