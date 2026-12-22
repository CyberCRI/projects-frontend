import type {
  NotificationsSettings,
  UserSlugOrId,
  UserModel,
  TranslatedUserModel,
} from 'shared-projects-frontend/models'

import { logoutFromKeycloak, refreshAccessToken } from '~/api/auth/auth.service'
import { getUser as _getUser } from 'shared-projects-frontend/apis'
import { checkExpiredToken } from '~/api/auth/keycloakUtils'
import { removeApiCookie } from '~/api/auth/cookie.service'
import type { AuthResult } from '~/api/auth/keycloak'

import type { Right } from 'shared-projects-frontend/interfaces'
import { userRights } from 'shared-projects-frontend/lib'
import { userSkeleton } from '~/skeletons/user.skeletons'
import { isNil, mapValues, pick } from 'es-toolkit'
import analytics from '~/analytics'
import { defineStore } from 'pinia'

// fix undefined localStorage on sever
let _localStorage = null
if (import.meta.client && typeof window !== 'undefined') _localStorage = window.localStorage
const localStorage = _localStorage

export interface UsersState {
  expiresIn?: number
  refreshToken?: string
  refreshTokenExp?: number
  accessToken?: string
  id?: number
  keycloak_id?: string
  userFromToken?: any
  userFromApi?: any
  permissions?: object
  id_token?: string
  roles?: string[]
  notificationsCount?: number
  notificationsSettings?: NotificationsSettings
  userDataRefreshLoop?: ReturnType<typeof setInterval> | null
}

const useUsersStore = defineStore('users', () => {
  // store is initialized before app is started, so we must check expiration here too
  if (import.meta.client) checkExpiredToken()

  const organizatonCode = useOrganizationCode()

  const refreshToken = ref(localStorage?.getItem('REFRESH_TOKEN') ?? null)
  const userFromToken = ref(null)
  const userFromApi = ref(null)
  const accessToken = ref(localStorage?.getItem('ACCESS_TOKEN') ?? null)
  const keycloak_id = ref('')
  const id_token = ref(localStorage?.getItem('ID_TOKEN'))

  const rights = computed<Right>(() => {
    const safeUser = {
      permissions: userFromToken.value?.permissions || userFromApi.value?.permissions || [],
      roles: userFromToken.value?.roles || userFromApi.value?.roles || [],
    }
    return userRights(safeUser)
  })

  const notificationsCount = computed(() => {
    if (userFromApi.value) {
      return userFromApi.value.modules.notifications
    }
    return 0
  })

  const notificationsSettings = ref(null)
  const userDataRefreshLoop = ref(null)

  const id = computed<UserModel['id'] | undefined>(() => userFromApi.value?.id)

  const user = computed((): UserModel | null => {
    if (userFromToken.value) {
      return {
        id: userFromApi.value?.id,
        given_name: userFromApi.value?.given_name || userFromToken.value.given_name,
        family_name: userFromApi.value?.family_name || userFromToken.value.family_name,
        email: userFromApi.value?.email || userFromToken.value.email,
        roles: userFromApi.value?.roles || userFromToken.value.roles || [],
        permissions: userFromApi.value?.permissions || userFromToken.value.permissions || {},
        slug: userFromApi.value?.slug || userFromToken.value.slug,
        researcher: userFromApi.value?.researcher || userFromToken.value.researcher,
        signed_terms_and_conditions: userFromApi.value?.signed_terms_and_conditions || {},
        ...pick(userFromApi.value || {}, [
          'is_superuser',
          'linkedin',
          'facebook',
          'twitter',
          'website',
          'modules',
          'created_at',
          'location',
          'landline_phone',
          'mobile_phone',
          'skype',
          'settings',
        ]),
      }
    }
    return null
  })

  const isConnected = computed(
    (): boolean => !!(userFromToken.value && userFromApi.value && !isNil(user.value?.id))
  )

  const slugOrId = computed<UserSlugOrId | undefined>(() => user.value?.slug || user.value?.id)

  function stopUserDataRefreshLoop() {
    if (userDataRefreshLoop.value) {
      clearInterval(userDataRefreshLoop.value)
      userDataRefreshLoop.value = null
    }
  }

  function resetUser() {
    // a logged-in user is leaving: clear the cached analytics profile (the Mixpanel identity is kept)
    if (keycloak_id.value) analytics.resetUser()
    localStorage?.removeItem('REFRESH_TOKEN')
    localStorage?.removeItem('REFRESH_TOKEN_EXP')
    localStorage?.removeItem('ACCESS_TOKEN')
    localStorage?.removeItem('USER_ID') // TODO: keepin a while to allow past user clean up
    localStorage?.removeItem('KEYCLOAK_ID') // TODO: keepin a while to allow past user clean up
    localStorage?.removeItem('ID_TOKEN')
    refreshToken.value = ''
    accessToken.value = ''
    keycloak_id.value = ''
    userFromToken.value = null
    id_token.value = ''
    userFromApi.value = null
    notificationsSettings.value = null
    // API proxy cookie
    document.cookie = 'jwt_access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'
    sessionStorage?.clear()
  }

  function logOut() {
    sessionStorage?.clear()
    analytics.auth.logout()
    stopUserDataRefreshLoop()
    return removeApiCookie()
      .catch(console.error)
      .then(() => {
        logoutFromKeycloak()
        resetUser()
      })
  }

  // ex mutations
  function setUser(payload: UsersState) {
    localStorage?.setItem('EXPIRES_IN', payload.expiresIn)
    localStorage?.setItem('REFRESH_TOKEN', payload.refreshToken)
    localStorage?.setItem('REFRESH_TOKEN_EXP', '' + payload.refreshTokenExp)
    localStorage?.setItem('ACCESS_TOKEN', payload.accessToken)
    localStorage?.setItem('ID_TOKEN', payload.id_token)
    refreshToken.value = payload.refreshToken
    accessToken.value = payload.accessToken
    keycloak_id.value = payload.keycloak_id
    userFromToken.value = payload.userFromToken
    id_token.value = payload.id_token
    // API proxy cookie
    document.cookie = `jwt_access_token=${payload.accessToken}; path=/;`
  }

  async function logIn({
    access_token,
    refresh_token,
    expires_in,
    refresh_token_exp,
    parsedToken,
    id_token,
  }: AuthResult): Promise<string> {
    const keycloakID = parsedToken.sub
    setUser({
      expiresIn: expires_in,
      refreshToken: refresh_token,
      refreshTokenExp: refresh_token_exp,
      accessToken: access_token,
      keycloak_id: keycloakID,
      userFromToken: parsedToken,
      id_token: id_token,
    })
    analytics.identifyUser(keycloakID)
    analytics.auth.login()

    return access_token
  }

  // was refreshTock
  async function doRefreshToken(): Promise<string> {
    try {
      const { refresh_token, access_token, parsedToken, expires_in, refresh_token_exp, id_token } =
        await refreshAccessToken()

      if (refresh_token && access_token && parsedToken) {
        const keycloakID = parsedToken.sub
        setUser({
          expiresIn: expires_in,
          refreshToken: refresh_token,
          refreshTokenExp: refresh_token_exp,
          accessToken: access_token,
          id_token,
          keycloak_id: keycloakID,
          userFromToken: parsedToken,
        })
      } else {
        resetUser()
      }
      return access_token
    } catch (err) {
      console.error('Error refreshing the user token :', err)
      logOut()
    }
  }

  function startUserDataRefreshLoop() {
    if (id.value) {
      stopUserDataRefreshLoop()
      userDataRefreshLoop.value = setInterval(
        () => {
          console.log('Refreshing user data...')
          refreshUser()
        },
        1000 * 60 * 5 // 5 minutes
      )
    }
  }

  const forceSetUser = (user: UserModel | TranslatedUserModel) => {
    userFromApi.value = user
    // send (or update) the analytics profile now that the API user is known
    analytics.setUserProperties()
    startUserDataRefreshLoop()
  }

  async function getUser(id) {
    // id is keycloak_id OR django user id OR slug
    try {
      // TODO: except for permissions, useless props that are on userFromApi anyway (to check)
      const user = await _getUser(organizatonCode, id, {
        query: {
          modules: 'all',
        },
      })
      forceSetUser(user)
      return user
    } catch (err) {
      console.error(err)
    }
  }

  /**
   * refresh connected user (form permissions refresh)
   *
   * @function
   * @name refreshUser
   * @kind variable
   * @memberof useUsersStore.defineStore('users') callback
   * @returns {Promise<UserModel>}
   */
  const refreshUser = () => getUser(keycloak_id.value)

  watch(
    () => keycloak_id.value,
    (neo, old) => {
      if (neo && neo !== old) {
        refreshUser()
      }
    },
    { deep: true, immediate: true }
  )

  const settings = computed(() => {
    const defaultSettings = userSkeleton().settings
    if (!isConnected.value) {
      return {
        ...mapValues(defaultSettings, () => false),
        id: defaultSettings.id,
      }
    }

    return {
      ...defaultSettings,
      ...user.value.settings,
    }
  })

  return {
    // state
    refreshToken,
    userFromToken,
    userFromApi,
    accessToken,
    keycloak_id,
    rights,
    id_token,
    notificationsCount,
    notificationsSettings,
    userDataRefreshLoop,
    // getters
    isConnected,
    id,
    slugOrId,
    user,
    settings,
    // actions
    forceSetUser,
    stopUserDataRefreshLoop,
    resetUser,
    logOut,
    setUser,
    logIn,
    doRefreshToken,
    startUserDataRefreshLoop,
    refreshUser,
  }
})

export default useUsersStore
