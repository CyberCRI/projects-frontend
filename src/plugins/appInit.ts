import { defineNuxtPlugin } from '#imports'
import main from '~/main'

export default defineNuxtPlugin(async () => {
  // main make some unit (keycloak.spec) tests fail
  // so disable when in test mode
  // see https://github.com/nuxt/test-utils/issues/526
  const process = await import('node:process')
  const isTest = String(process.env?.TEST) === 'true'
  // in Storybook, components are rendered in isolation: no API/keycloak/sentry bootstrap
  const isStorybook = String(import.meta.env.STORYBOOK) === 'true'
  if (!isTest && !isStorybook) {
    await main()
  }
})
