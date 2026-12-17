import type { ProjectLocationForm } from 'shared-projects-frontend/models'

import type { ProjectRefAnalytic } from '~/analytics/payload'
import { projectRef, titleRef } from '~/analytics/payload'
import analytics from '~/analytics/index'

export interface LocationAnalytic {
  project: ProjectRefAnalytic
  location: ProjectLocationForm
}

// No address, coordinates or description: location id, title and type, and parent project
const toPayload = ({ project, location }: LocationAnalytic) => ({
  project: projectRef(project),
  location: { ...titleRef(location), type: location?.type ?? null },
})

export default {
  /**
   * "Add team/impact point" analytic event
   * @param location
   */
  addLocationMapPoint(location: LocationAnalytic): void {
    const eventName = location.location.type === 'team' ? 'add_team_point' : 'add_impact_point'
    analytics.track(eventName, toPayload(location))
  },
  /**
   * "update team/impact point" analytic event
   */
  updateLocationMapPoint(location: LocationAnalytic): void {
    const eventName =
      location.location.type === 'team' ? 'update_team_point' : 'update_impact_point'
    analytics.track(eventName, toPayload(location))
  },
  /**
   * "Delete team/impact point" analytic event
   * @param location
   */
  deleteLocationMapPoint(location: LocationAnalytic): void {
    const eventName =
      location.location.type === 'team' ? 'delete_team_point' : 'delete_impact_point'
    analytics.track(eventName, toPayload(location))
  },
}
