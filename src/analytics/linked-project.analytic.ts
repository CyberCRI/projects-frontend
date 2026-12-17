import type { LinkedProject } from 'shared-projects-frontend/models'

import { projectRef } from '~/analytics/payload'
import analytics from '~/analytics'

// Not the full project models: link id, and id and title of both projects
const toPayload = (linked: LinkedProject) => ({
  id: linked?.id ?? null,
  project: projectRef(linked?.project),
  target: projectRef(linked?.target),
})

export default {
  addLinkedProject(project: LinkedProject) {
    analytics.track('add_linked_project', toPayload(project))
  },

  patchLinkedProject(project: LinkedProject) {
    analytics.track('patch_linked_project', toPayload(project))
  },

  removeLinkedProject(project: LinkedProject) {
    analytics.track('remove_linked_project', toPayload(project))
  },
}
