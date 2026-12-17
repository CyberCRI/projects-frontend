import type { AttachmentFileModel } from 'shared-projects-frontend/models'

import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

export interface AttachmentAnalytic {
  project: ProjectRefAnalytic
  attachment: AttachmentFileModel
}

// No description or file URL: attachment id and title, and parent project
const toPayload = ({ project, attachment }: AttachmentAnalytic) => ({
  project: projectRef(project),
  attachment: titleRef(attachment),
})

export default {
  /**
   * "Add attachment" analytic event
   * @param attachment
   */
  addAttachment(attachment: AttachmentAnalytic): void {
    analytics.track('add_attachment-file', toPayload(attachment))
  },

  /**
   * "Update attachment" analytic event
   * @param attachment
   */
  updateAttachment(attachment: AttachmentAnalytic): void {
    analytics.track('update_attachment-file', toPayload(attachment))
  },

  /**
   * "Remove attachment" analytic event
   * @param attachment
   */
  removeAttachment(attachment: AttachmentAnalytic): void {
    analytics.track('remove_attachment-file', toPayload(attachment))
  },
}
