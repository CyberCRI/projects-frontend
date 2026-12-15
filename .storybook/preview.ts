import type { Preview } from '@storybook-vue/nuxt'
import { sb } from 'storybook/test'
import { useNuxtApp } from '#imports'
import { installApiMockDefaults } from './mocks/api'
import { withOrganization } from './mocks/stores'

// Modules with network / navigation side effects. Spies keep the original
// exports; safe defaults are installed in `beforeEach` (see mocks/api.ts) and
// stories can override them with `mocked(fn).mockXxx(...)`.
sb.mock(import('../src/api/utils.ts'), { spy: true })
sb.mock(import('../src/api/auth/auth.service.ts'), { spy: true })
// automocked (no real implementation at all): the users store calls it as soon as it's created
// (checkExpiredToken → removeApiCookie), which would hit `user/remove-authentication-cookie`
sb.mock(import('../src/api/auth/cookie.service.ts'))
// spied: search / filter / recommendation components call these directly or through
// src/api/v2/*.service.ts and the stores (defaults in mocks/search.ts)
sb.mock(import('shared-projects-frontend/apis'), { spy: true })

// Runtime config: @storybook-vue/nuxt@10 bakes `nuxt.options.runtimeConfig`
// (the defaults from nuxt.config.ts, i.e. empty strings) into the preview and
// does not support per-story overrides. `appPublicBinariesPrefix` is therefore
// '' so usePublicURL() leaves absolute / data: URLs untouched.

const preview: Preview = {
  // generate a Docs page for every component (opt out with tags: ['!autodocs'])
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // report violations in the panel without failing stories
      test: 'todo',
    },
  },
  globalTypes: {
    locale: {
      description: 'Interface language',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'fr', title: 'Français' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    locale: 'en',
  },
  beforeEach() {
    installApiMockDefaults()
  },
  decorators: [
    // every story runs inside a known organization (languages, code...)
    withOrganization(),
    (story, context) => ({
      components: { story },
      setup() {
        const i18n = useNuxtApp().$i18n as { setLocale: (l: string) => Promise<void> }
        i18n.setLocale(context.globals.locale ?? 'en')
      },
      template: '<div id="app" class="storybook-root"><story /></div>',
    }),
  ],
}

export default preview
