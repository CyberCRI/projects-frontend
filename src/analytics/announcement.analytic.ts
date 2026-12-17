import type { AnnouncementModel } from 'shared-projects-frontend/models'
import type { ProjectAnalytic } from '~/analytics/project.analytic'
import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

export interface Announcement {
  project: ProjectRefAnalytic
  announcement: AnnouncementModel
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
   * "view announcement" analytic event
   * @param project
   */
  viewAnnouncement(project: ProjectAnalytic): void {
    analytics.track('view_announcement', {
      project: {
        id: project.id,
        name: project.title,
      },
    })
  },
  /**
   * "Announcement apply form opened" analytic event
   * @param project
   */
  applyFormAnnouncement(project: ProjectAnalytic) {
    analytics.track('apply_form_announcement', {
      project: {
        id: project.id,
        name: project.title,
      },
    })
  },
  /**
   * "Apply announcement project" analytic event
   * @param project
   */
  applyAnnouncementProject(project: ProjectAnalytic): void {
    analytics.track('apply_announcement_project', {
      project: {
        id: project.id,
        name: project.title,
      },
    })
  },
  showMoreAnnouncement() {
    analytics.track('show_more_announcement', {})
  },
  showLessAnnouncement() {
    analytics.track('show_less_announcement', {})
  },
}
