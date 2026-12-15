import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook-vue/nuxt'

/**
 * CommonJS dependencies that must be pre-bundled to ESM for the dev server.
 *
 * @storybook-vue/nuxt sets `optimizeDeps.noDiscovery: true`
 * (node_modules/@storybook-vue/nuxt/dist/preset.mjs), so Vite only pre-bundles
 * what is listed in `optimizeDeps.include`. Any other CJS module is served raw
 * and the browser fails with "doesn't provide an export named …" or
 * "require is not defined". `storybook build` (Rollup) is not affected.
 * See README-storybook.md → Troubleshooting.
 */
const CJS_DEPS = [
  'core-js/actual/array/to-sorted', // global shim plugin (nuxt.config.ts → shimToSorted)
  'highlight.js', // CodeBlock.vue
  'highlight.js/lib/core', // lowlight → shared-projects-frontend/lib (loaded by every story)
  'lowlight',
  'croppr', // ImageResizer.vue
  'axe-core', // @storybook/addon-a11y
]

/**
 * Dependencies of shared-projects-frontend resolved from this project.
 *
 * When IMPORT_SHARED_PACKAGE_OVERRIDE points to a sibling checkout, its imports
 * resolve to that checkout's own node_modules: those files are outside the
 * optimizer and would be served raw. Deduping forces this project's copies
 * (the @tiptap/* and prosemirror-* ones are already deduped in nuxt.config.ts).
 */
const SHARED_PACKAGE_DEPS = ['lowlight', 'highlight.js']

const config: StorybookConfig = {
  stories: ['../src/components/**/*.mdx', '../src/components/**/*.stories.@(js|ts)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook-vue/nuxt',
    options: {},
  },
  docs: {
    defaultName: 'Docs',
  },
  // globals.ts must be evaluated before the framework preview, which imports the app plugins
  previewAnnotations: async (entries = []) => [
    fileURLToPath(new URL('./globals.ts', import.meta.url)),
    ...entries,
  ],
  async viteFinal(viteConfig) {
    // Lets app code detect Storybook (see src/plugins/appInit.ts) and skip
    // side effects such as API bootstrapping, Keycloak login and Sentry.
    viteConfig.define = {
      ...viteConfig.define,
      'import.meta.env.STORYBOOK': JSON.stringify('true'),
    }
    viteConfig.optimizeDeps = {
      ...viteConfig.optimizeDeps,
      include: [...(viteConfig.optimizeDeps?.include ?? []), ...CJS_DEPS],
    }
    viteConfig.resolve = {
      ...viteConfig.resolve,
      dedupe: [...(viteConfig.resolve?.dedupe ?? []), ...SHARED_PACKAGE_DEPS],
    }
    return viteConfig
  },
}

export default config
