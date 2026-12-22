import { patchUser } from 'shared-projects-frontend/apis'

import useUsersStore from '~/stores/useUsers'
import analytics from '~/analytics'

type OnboardingKey =
  | 'show_welcome'
  | 'create_project'
  | 'take_tour'
  | 'explore_projects'
  | 'complete_profile'
  | 'show_progress'
  | 'show_complete_profile_modal'
  | 'show_profile_completed_modal'
  | 'show_take_tour_modal'

export type OnboardingStatusType = {
  [key in OnboardingKey]?: boolean | number
}

// onboarding todos (set to false once done), as opposed to UI display flags
const ONBOARDING_STEPS: OnboardingKey[] = [
  'complete_profile',
  'take_tour',
  'explore_projects',
  'create_project',
]

export default function useOnboardingStatus() {
  const onboardingTrap = async (key: OnboardingKey, val: boolean) => {
    // TODO pinia check this
    const organizationCode = useOrganizationCode()
    const usersStore = useUsersStore()
    const connected = usersStore.isConnected
    if (connected) {
      const user = usersStore.userFromApi
      const status = user?.onboarding_status || {}
      if (status[key] !== val) {
        const payload = { onboarding_status: { ...status, [key]: val } }
        await patchUser(organizationCode, user.id, payload)
        if (val === false && ONBOARDING_STEPS.includes(key)) analytics.auth.onboardingStep(key)
        await usersStore.refreshUser()
      }
    }
  }

  const onboardingTrapAll = async (newStatus: OnboardingStatusType) => {
    const organizationCode = useOrganizationCode()

    // TODO pinia check this
    const usersStore = useUsersStore()
    const connected = usersStore.isConnected
    if (connected) {
      const user = usersStore.userFromApi
      const status = user?.onboarding_status || {}

      const statusIsDifferent = Object.keys(newStatus).some((key) => status[key] !== newStatus[key])

      if (statusIsDifferent) {
        const payload = { onboarding_status: { ...status, ...newStatus } }
        await patchUser(organizationCode, user.id, payload)
        await usersStore.refreshUser()
      }
    }
  }

  return {
    onboardingTrap,
    onboardingTrapAll,
  }
}
