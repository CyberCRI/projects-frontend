import type {
  ProjectMembersAddInput,
  ProjectMembersDeleteInput,
  ProjectSlugOrId,
} from 'shared-projects-frontend/models'

import { projectRef } from '~/analytics/payload'
import analytics from '~/analytics'

export interface ProjectAnalytic {
  id: string // Project id (in OLD API was called shortid)
  title?: string
}

export interface MemberAnalytic {
  project: {
    id: ProjectSlugOrId
    title?: string
  }
  // user ids / group ids by role: no other personal data
  members: ProjectMembersAddInput | ProjectMembersDeleteInput
}

export default {
  /**
   * "Create project" analytic event
   * @param project
   */
  create(project: ProjectAnalytic): void {
    analytics.track('create_project', {
      project: projectRef(project),
    })
  },
  /**
   * "Delete project" analytic event
   * @param project
   */
  delete(project: ProjectAnalytic): void {
    analytics.track('delete_project', {
      project: projectRef(project),
    })
  },
  /**
   * "duplicate project" analytic event
   * @param project source project
   * @param newProject the copy
   */
  duplicate(project: ProjectAnalytic, newProject: ProjectAnalytic): void {
    analytics.track('duplicate_project', {
      project: projectRef(project),
      newProject: projectRef(newProject),
    })
  },
  /**
   * "Update Description project" analytic event
   * @param project
   */
  updateDescription(project: ProjectAnalytic): void {
    analytics.track('update_project_description', {
      project: projectRef(project),
    })
  },
  /**
   * "Update life_status" analytic event
   * @param project
   * @param lifeStatus new life status
   */
  updateStatus(project: ProjectAnalytic, lifeStatus: string): void {
    analytics.track('update_project_status', {
      project: projectRef(project),
      life_status: lifeStatus,
    })
  },
  /**
   * "Update visibility" analytic event
   * @param project
   * @param publicationStatus new publication status
   */
  updateVisibility(project: ProjectAnalytic, publicationStatus: string): void {
    analytics.track('update_project_visibility', {
      project: projectRef(project),
      publication_status: publicationStatus,
    })
  },
  /**
   * "Review project" analytic event
   * @param project
   * @param reviewId
   */
  review(project: ProjectAnalytic, reviewId: string | number): void {
    analytics.track('review_project', {
      project: projectRef(project),
      review_id: reviewId,
    })
  },
  /**
   * "Search project" analytic event (debounced by the caller)
   * @param filters search text and query filters
   */
  search(filters: Record<string, unknown>): void {
    analytics.track('search_project', { filters })
  },
  /**
   * "Update project sort" analytic event
   * @param sortBy new sort mode
   */
  updateSort(sortBy: string): void {
    analytics.track('update_sort_project', { sort_by: sortBy })
  },

  /**
   * "Add teamMember" analytic event
   * @param member
   */
  addMember(member: MemberAnalytic): void {
    analytics.track('add_team_member_project', {
      project: projectRef(member.project),
      members: member.members,
    })
  },
  /**
   * "Remove team member" analytic event
   * @param member
   */
  removeTeamMember(member: MemberAnalytic): void {
    analytics.track('remove_team_member_project', {
      project: projectRef(member.project),
      members: member.members,
    })
  },
}
