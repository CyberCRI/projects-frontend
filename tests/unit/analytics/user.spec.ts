import { identifyUser, resetUser, setUserProperties } from '~/analytics/analytics'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import useUsersStore from '~/stores/useUsers'
import Mixpanel from 'mixpanel-browser'

const apiUser = {
  id: 42,
  given_name: 'Ada',
  family_name: 'Lovelace',
  email: 'ada@example.org',
  roles: ['user'],
  modules: {},
}

describe('analytics user profile', () => {
  let usersStore

  beforeEach(() => {
    setActivePinia(createPinia())
    usersStore = useUsersStore()
    // start from a fresh analytics state (clears the "last sent" cache)
    resetUser()
    vi.clearAllMocks()
  })

  it('identifyUser only identifies, without sending properties', () => {
    identifyUser('kc-id')
    expect(Mixpanel.identify).toHaveBeenCalledWith('kc-id')
    expect(Mixpanel.people.set).not.toHaveBeenCalled()
  })

  it('does nothing without a user, or before the API user is loaded', () => {
    setUserProperties()
    expect(Mixpanel.people.set).not.toHaveBeenCalled()

    // token only, no API user: no id yet
    usersStore.setUser({
      refreshToken: 'r',
      accessToken: 'a',
      keycloak_id: 'kc-id',
      id_token: 'i',
      userFromToken: { given_name: 'Ada', family_name: 'Lovelace', email: 'ada@example.org' },
    })
    setUserProperties()
    expect(Mixpanel.people.set).not.toHaveBeenCalled()
  })

  it('sends the properties once the API user is loaded, and skips identical repeats', () => {
    usersStore.setUser({
      refreshToken: 'r',
      accessToken: 'a',
      keycloak_id: 'kc-id',
      id_token: 'i',
      userFromToken: { email: 'ada@example.org' },
    })
    usersStore.userFromApi = apiUser

    setUserProperties()
    expect(Mixpanel.people.set).toHaveBeenCalledWith({
      $name: 'Ada Lovelace',
      $email: 'ada@example.org',
      id: 42,
      roles: ['user'],
    })
    expect(Mixpanel.people.set_once).toHaveBeenCalledWith('page_views', 0)

    setUserProperties()
    expect(Mixpanel.people.set).toHaveBeenCalledTimes(1)

    // profile changed: sent again, but page_views is not re-initialised
    usersStore.userFromApi = { ...apiUser, family_name: 'King' }
    setUserProperties()
    expect(Mixpanel.people.set).toHaveBeenCalledTimes(2)
    expect(Mixpanel.people.set_once).toHaveBeenCalledTimes(1)
  })

  it('resetUser keeps the Mixpanel identity and allows sending the profile again', () => {
    usersStore.setUser({
      refreshToken: 'r',
      accessToken: 'a',
      keycloak_id: 'kc-id',
      id_token: 'i',
      userFromToken: { email: 'ada@example.org' },
    })
    usersStore.userFromApi = apiUser
    setUserProperties()

    resetUser()
    // logout keeps the same distinct_id / device id
    expect(Mixpanel.reset).not.toHaveBeenCalled()

    setUserProperties()
    expect(Mixpanel.people.set).toHaveBeenCalledTimes(2)
  })
})
