import { useNuxtApp, useRuntimeConfig } from '#imports'
import initOrganization from './app/initOrganization'
import { initializeClientApi } from '~/config/apis'
import quickLogin from '~/app/quickLogin'
import initSentry from '~/app/initSentry'
//import initApp from '~/app/initApp'
import initUser from '~/app/initUser'
import analytics from '~/analytics'

// quick redirect to keycloak login if url says so
if (import.meta.client) {
  // initialize client apis with projects-frontend options/config
  initializeClientApi()
  quickLogin()

  // bug fix for leaflet's marker
  // TODO: check if it is still needed
  // if (import.meta.client) fixLeaflet()
}

export default async function main(): Promise<void> {
  const runtimeConfig = useRuntimeConfig()
  const nuxtApp = useNuxtApp()
  // add org code to html class for personalized fonts
  document?.querySelector('html').classList.add('org-' + runtimeConfig.public.appApiOrgCode)

  if (import.meta.client) {
    // browser only, and before organization/user init (they register/identify in analytics)
    analytics.init()
    await initOrganization()
    await initUser()
    await initSentry(nuxtApp.vueApp)
  }
}

// let's go
//main()
