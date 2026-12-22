import type { CommentModel, TranslatedComment } from 'shared-projects-frontend/models'
import type { ProjectRefAnalytic } from '~/analytics/payload'
import { idRef, projectRef } from '~/analytics/payload'
import analytics from '@/analytics/index'

export interface CommentAnalytic {
  project: ProjectRefAnalytic
  comment: CommentModel | TranslatedComment
}

// No content or author: comment id, parent comment id (reply) and parent project
const toPayload = ({ project, comment }: CommentAnalytic) => ({
  project: projectRef(project),
  comment: {
    ...idRef(comment),
    reply_on: (comment as { reply_on?: number } | undefined)?.reply_on ?? null,
  },
})

export default {
  /**
   * "Comment project" analytic event
   * @param comment
   */
  comment(comment: CommentAnalytic): void {
    analytics.track('comment_project', toPayload(comment))
  },
  /**
   * "Update Comment project" analytic event
   * @param comment
   */
  updateComment(comment: CommentAnalytic): void {
    analytics.track('update_comment_project', toPayload(comment))
  },
  /**
   * "Delete Comment project" analytic event
   * @param comment
   */
  deleteComment(comment: CommentAnalytic): void {
    analytics.track('delete_comment_project', toPayload(comment))
  },
}
