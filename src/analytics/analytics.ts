// Full API reference: https://developer.mixpanel.com/docs/javascript-full-api-reference
import useOrganizationsStore from '~/stores/useOrganizations'
import useUsersStore from '~/stores/useUsers'

import type { RequestOptions } from 'mixpanel-browser'
import { useRuntimeConfig } from '#imports'
import Mixpanel from 'mixpanel-browser'

export const mixpanel = Mixpanel

/**
 * Init Analytics libraries
 */
export const init = (): void => {
  // mixpanel-browser needs window/document/storage: never init during SSR
  if (!import.meta.client) return

  const runtimeConfig = useRuntimeConfig()

  if (!runtimeConfig.public.appMixpanelProjectToken) {
    console.error('Analytics missing env variable NUXT_PUBLIC_APP_MIXPANEL_PROJECT_TOKEN')
    return
  }
  // Init Mixpanel
  Mixpanel.init(runtimeConfig.public.appMixpanelProjectToken, {
    // Always send to the same-origin proxy (src/server/routes/_e), so ad blockers don't drop events.
    // The proxy forwards to NUXT_PUBLIC_APP_MIXPANEL_API_URL.
    api_host: `${window.location.origin}/_e`,
    // debug: process.env.NODE_ENV === 'development',
  })
  // Useful for testing in dev
  // Mixpanel.reset()
}

/**
 * Set organization properties for all analytic events sent
 */
export const setOrganizationProperties = () => {
  const organizationsStore = useOrganizationsStore()
  try {
    Mixpanel.register({
      // Only add organization properties if not null
      ...(organizationsStore.current && {
        organization: {
          id: organizationsStore.current.id,
          code: organizationsStore.current.code,
          name: organizationsStore.current.name,
        },
      }),
    })
  } catch (err) {
    // Don't catch error if analytics return an error so it doesn't impact the App
    console.error('Analytics error setOrganizationProperties', err)
  }
}

/**
 * Identify user after login
 * @param userId
 */
export const identifyUser = (userId: string) => {
  try {
    // User properties are sent later, once the API user is loaded (see useUsers forceSetUser)
    Mixpanel.identify(userId)
  } catch (err) {
    // Don't catch error if analytics return an error so it doesn't impact the App
    console.error('Analytics error identifyUser', err)
  }
}

// Last user properties sent, to skip identical updates (user data is refreshed every 5 minutes)
let lastUserProperties: string | null = null

/**
 * Set additional information about the user identity.
 * Called each time the API user is (re)loaded; does nothing until it is, or if nothing changed.
 */
export const setUserProperties = () => {
  try {
    const usersStore = useUsersStore()
    const user = usersStore.user
    // API user not loaded yet (only the token data): wait for it
    if (!user || !usersStore.id) return

    const properties = {
      // Common properties with Mixpanel
      $name: `${user.given_name ?? ''} ${user.family_name ?? ''}`.trim(),
      $email: user.email,
      // Custom properties on our side
      id: usersStore.id,
      roles: user.roles,
    }
    const serialized = JSON.stringify(properties)
    if (serialized === lastUserProperties) return

    Mixpanel.people.set(properties)
    if (lastUserProperties === null) {
      // Set "page_views" only if it doesn't exist yet, to not overwrite previous value
      Mixpanel.people.set_once('page_views', 0)
    }
    lastUserProperties = serialized
  } catch (err) {
    // Don't catch error if analytics return an error so it doesn't impact the App
    console.error('Analytics error setUserProperties', err)
  }
}

/**
 * Forget the identified user (on logout), so the next visitor gets a new anonymous identity
 */
export const resetUser = () => {
  try {
    lastUserProperties = null
    Mixpanel.reset()
  } catch (err) {
    // Don't catch error if analytics return an error so it doesn't impact the App
    console.error('Analytics error resetUser', err)
  }
}

/**
 * Wrapper to send event (based on Mixpanel track method), can be adapted later if we use two analytics libraries/tools
 * Ref Mixpanel track method: https://developer.mixpanel.com/docs/javascript-full-api-reference#mixpaneltrack
 * @param eventName
 * @param properties
 * @param options
 * @param callback
 */
export const track = (
  eventName: string,
  properties?: any,
  options?: RequestOptions,
  callback?: () => void
) => {
  try {
    Mixpanel.track(eventName, properties, options, callback)
  } catch (err) {
    // Don't catch error if analytics return an error so it doesn't impact the App
    console.error('Analytics error track', err)
  }
}
