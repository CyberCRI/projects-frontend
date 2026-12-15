/**
 * API / side-effect modules mocked for every story (registered in preview.ts
 * with `sb.mock`). Default implementations are installed in `beforeEach` and
 * can be overridden per story:
 *
 *   import { mocked } from 'storybook/test'
 *   import { getFileFromURL } from '~/api/utils'
 *   beforeEach: () => { mocked(getFileFromURL).mockRejectedValue(new Error('404')) }
 */
import { goToKeycloakLoginPage, redirect } from '~/api/auth/auth.service'
import { removeApiCookie } from '~/api/auth/cookie.service'
import { installSearchApiMockDefaults } from './search'
import { placeholderImage } from './fixtures'
import { getFileFromURL } from '~/api/utils'
import { mocked } from 'storybook/test'

export function installApiMockDefaults() {
  // ImageEditor fetches its default picture as a File
  mocked(getFileFromURL).mockImplementation(async (url: string, filename?: string) => {
    const blob = await fetch(url.startsWith('data:') ? url : placeholderImage()).then((r) =>
      r.blob()
    )
    return new File([blob], filename ?? 'image.svg', { type: blob.type })
  })
  // never leave Storybook for Keycloak
  mocked(goToKeycloakLoginPage).mockResolvedValue(undefined)
  mocked(redirect).mockImplementation(() => undefined)
  // no API call when the users store checks/clears tokens or logs out
  mocked(removeApiCookie).mockResolvedValue(undefined)
  // tags, classifications, categories, recommendations, search (shared-projects-frontend/apis)
  installSearchApiMockDefaults()
}
