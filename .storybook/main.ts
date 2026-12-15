import type { StorybookConfig } from '@storybook-vue/nuxt'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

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

/**
 * Modules of shared-projects-frontend mocked with `sb.mock` in preview.ts.
 *
 * Storybook resolves `sb.mock` paths with Node (node_modules), ignoring Vite
 * aliases, and only mocks the file at that exact path. With
 * IMPORT_SHARED_PACKAGE_OVERRIDE the app would load the sibling checkout's
 * copy instead, which is never mocked (→ `mocked(fn).mockImplementation is
 * not a function`). These modules are therefore always loaded from
 * node_modules in Storybook; the rest of the package still follows the override.
 * They are also pre-bundled (see `optimizeDeps` below): in dev, Storybook only
 * mocks a package when it is served from Vite's `deps/` folder.
 */
const MOCKED_SHARED_MODULES = ['shared-projects-frontend/apis']
const requireFromRoot = createRequire(fileURLToPath(new URL('../package.json', import.meta.url)))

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
      // mocked packages must be pre-bundled: in dev, Storybook only mocks a package served from `deps/`
      include: [...(viteConfig.optimizeDeps?.include ?? []), ...CJS_DEPS, ...MOCKED_SHARED_MODULES],
    }
    // first match wins: these entries must come before the `shared-projects-frontend` override
    const alias = viteConfig.resolve?.alias ?? {}
    const mockedSharedAliases = MOCKED_SHARED_MODULES.map((id) => ({
      find: new RegExp(`^${id.replace(/[/.-]/g, '\\$&')}$`),
      replacement: requireFromRoot.resolve(id),
    }))
    viteConfig.resolve = {
      ...viteConfig.resolve,
      alias: [
        ...mockedSharedAliases,
        ...(Array.isArray(alias)
          ? alias
          : Object.entries(alias).map(([find, replacement]) => ({ find, replacement }))),
      ],
      dedupe: [...(viteConfig.resolve?.dedupe ?? []), ...SHARED_PACKAGE_DEPS],
    }
    return viteConfig
  },
}

export default config
