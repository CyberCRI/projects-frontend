import type { LinkedProject } from 'shared-projects-frontend/models'

import { projectRef } from '~/analytics/payload'
import analytics from '~/analytics'

type LinkedProjectRef = Pick<LinkedProject, 'id'> & {
  project?: { id?: string; title?: string }
  target?: { id?: string; title?: string }
}

// Not the full project models: link id, and id and title of both projects
const toPayload = (linked: LinkedProjectRef) => ({
  id: linked?.id ?? null,
  project: projectRef(linked?.project),
  target: projectRef(linked?.target),
})

export default {
  addLinkedProject(project: LinkedProjectRef) {
    analytics.track('add_linked_project', toPayload(project))
  },

  removeLinkedProject(project: LinkedProjectRef) {
    analytics.track('remove_linked_project', toPayload(project))
  },
}
