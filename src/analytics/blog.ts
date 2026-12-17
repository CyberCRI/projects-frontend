import type { BlogEntryModel } from 'shared-projects-frontend/models'

import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

export interface BlogAnalytic {
  project: ProjectRefAnalytic
  blogEntry: BlogEntryModel
}
// No content: blog entry id and title, and parent project
const toPayload = ({ project, blogEntry }: BlogAnalytic) => ({
  project: projectRef(project),
  blogEntry: titleRef(blogEntry),
})

export default {
  /**
   * "Add blog post" analytic event
   * @param blog
   */
  addBlog(blog: BlogAnalytic): void {
    analytics.track('add_blog_project', toPayload(blog))
  },
  /**
   * "Update blog post" analytic event
   * @param blog,
   */
  updateBlog(blog: BlogAnalytic): void {
    analytics.track('update_blog_project', toPayload(blog))
  },
  /**
   * "remove blog post" analytic event
   * @param blog,
   */
  removeBlog(blog: BlogAnalytic): void {
    analytics.track('remove_blog_project', toPayload(blog))
  },
}
