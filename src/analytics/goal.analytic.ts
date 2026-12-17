import type { GoalModel } from 'shared-projects-frontend/models'

import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics'

export interface GoalAnalytic {
  project: ProjectRefAnalytic
  goal: GoalModel
}

// No description: goal id and title, and parent project
const toPayload = ({ project, goal }: GoalAnalytic) => ({
  project: projectRef(project),
  goal: titleRef(goal),
})

export default {
  /**
   * "Add Goal project" analytic event
   * @param goal
   */
  addGoalProject(goal: GoalAnalytic): void {
    analytics.track('add_goal', toPayload(goal))
  },

  /**
   * "Update Goal project" analytic event
   * @param goal
   */
  updateGoalProject(goal: GoalAnalytic): void {
    analytics.track('update_goal', toPayload(goal))
  },

  /**
   * "Remove Goal project" analytic event
   * @param goal
   */
  removeGoalProject(goal: GoalAnalytic): void {
    analytics.track('remove_goal', toPayload(goal))
  },

  /**
   * "Update SDGs" analytic event
   * @param project_id
   * @param sdgs
   */
  updateSDG(project_id: string, sdgs: { id: number; title: string }[]): void {
    analytics.track('update_SDG', {
      project: {
        id: project_id,
      },
      sdgs,
    })
  },
}
