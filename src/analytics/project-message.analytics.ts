import type { ProjectMessageModel } from 'shared-projects-frontend/models'

import type { ProjectRefAnalytic } from '~/analytics/payload'
import { idRef, projectRef } from '~/analytics/payload'
import analytics from '~/analytics/index'

export interface ProjectMessageAnalytic {
  project: ProjectRefAnalytic
  projectMessage: ProjectMessageModel
}

// No content or author: message id, parent message id (reply) and parent project
const toPayload = ({ project, projectMessage }: ProjectMessageAnalytic) => ({
  project: projectRef(project),
  projectMessage: {
    ...idRef(projectMessage),
    reply_on: (projectMessage as { reply_on?: number } | undefined)?.reply_on ?? null,
  },
})

export default {
  /**
   * "ProjectMessage" analytic event
   * @param projectMessage
   */
  projectMessage(projectMessage: ProjectMessageAnalytic): void {
    analytics.track('project_message', toPayload(projectMessage))
  },
  /**
   * "Update Project Message" analytic event
   * @param projectMessage
   */
  updateProjectMessage(projectMessage: ProjectMessageAnalytic): void {
    analytics.track('update_project_message', toPayload(projectMessage))
  },
  /**
   * "Delete Project Message" analytic event
   * @param projectMessage
   */
  deleteProjectMessage(projectMessage: ProjectMessageAnalytic): void {
    analytics.track('delete_project_message', toPayload(projectMessage))
  },
}
