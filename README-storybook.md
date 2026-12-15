# Storybook

[Storybook](https://storybook.js.org/) is used to develop, document and review the UI components of Projects in isolation.
It currently covers the shared components in `src/components/base/`.

- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Project layout](#project-layout)
- [Adding a story](#adding-a-story)
- [Mocking context (stores, API, editor…)](#mocking-context)
- [Checking your stories](#checking-your-stories)
- [Maintenance](#maintenance)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

## Quick start

```bash
yarn install
yarn storybook          # dev server on http://localhost:6006 (hot reload)
yarn build-storybook    # static build in ./storybook-static (git-ignored)
```

Serve a static build locally with any static server, e.g. `npx http-server storybook-static`.

Useful UI features:

- **Controls**: edit props live. v-model components keep the control in sync with what you type.
- **Actions**: every emitted event (and native clicks on buttons) is logged.
- **Docs**: an auto-generated page per component (props table, descriptions, all stories).
- **Accessibility**: violations reported by `@storybook/addon-a11y` (informational, they don't fail stories).
- **Locale** toolbar (🌐): switch the interface language between English and French.

The conventions are also available inside Storybook: **Base → Writing stories**.

## How it works

We use the Nuxt integration (`@nuxtjs/storybook` + the `@storybook-vue/nuxt` framework).
For every story, Storybook boots a real Nuxt app. Because of that, these work exactly as in the application:

- auto-imports (`ref`, `computed`, `useNuxtI18n`, `useModal`, `usePublicURL`…) and auto-registered components
  inside `.vue` files. **Not** in a story's `render` template: that template is compiled at runtime, so every
  component it uses (`LpiButton`, `IconImage`…) must be imported and listed in `components: { … }`. Otherwise
  it silently renders as an unknown `<lpibutton>` tag.
- i18n (`$t`), Pinia stores, the `v-click-outside` / `v-disable-focus` directives
- global SCSS (`reset.scss`, `main.scss`, CSS variables)
- `NuxtLink` and `to` props

A Storybook build defines `import.meta.env.STORYBOOK === 'true'`. Some app plugins check it to skip side effects
that make no sense for isolated components:

| Plugin                                     | Skipped in Storybook                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `src/plugins/appInit.ts`                   | API bootstrap (`initOrganization`, `initUser`), Keycloak quick login, Sentry |
| `src/plugins/router-before-each.client.ts` | auth / permission route guards                                               |
| `src/plugins/router-after-each.client.ts`  | analytics page views                                                         |

If you add a plugin with network or auth side effects, add the same guard:

```ts
if (String(import.meta.env.STORYBOOK) === 'true') return
```

Unlike in Nuxt, the app plugins (and everything they import) are evaluated **before** `@storybook-vue/nuxt` sets up
some globals. `.storybook/globals.ts` is loaded before anything else (`previewAnnotations` in `main.ts`) and defines
the globals that app modules read at import time, currently `$fetch`.

## Project layout

```
.storybook/
├── main.ts           # stories glob, addons, framework, STORYBOOK define, CommonJS deps to pre-bundle
├── globals.ts        # globals needed before any app module is imported ($fetch)
├── preview.ts        # global decorators, locale toolbar, module mocks (sb.mock), autodocs
├── utils.ts          # story helpers: emitsArgs, vModelRender, iconArgType, ICON_NAMES
└── mocks/
    ├── fixtures.ts   # deterministic sample data (images, user, errors, options, dates, text…)
    ├── stores.ts     # Pinia decorators: withConnectedUser, withAnonymousUser, withOrganization, withProjectCategories, withStores
    ├── search.ts     # tags, classifications, categories, projects, users, search results + shared API defaults
    ├── pagination.ts # storyPagination(): a real usePagination instance
    ├── tiptap.ts     # useStoryEditor(): a real (non collaborative) TipTap editor
    └── api.ts        # default behaviour of mocked API / auth modules

src/components/base/
├── WritingStories.mdx                 # conventions page (shown in Storybook)
├── button/LpiButton.vue
├── button/LpiButton.stories.ts        # ← stories live next to their component
└── …
```

Stories are picked up from `src/components/**/*.stories.(js|ts)` and `src/components/**/*.mdx`,
so you can add stories for components outside `base/` without changing the config.

## Adding a story

1. Create `MyComponent.stories.ts` **next to** `MyComponent.vue`.
2. Start from this skeleton:

```ts
import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import LpiSnackbar from './LpiSnackbar.vue'

/** One-line description: shown on the Docs page. */
const meta = {
  title: 'Base/LpiSnackbar', // mirrors the folder: Base/<Folder>/<Component>
  component: LpiSnackbar,
  args: { type: 'info', ...emitsArgs('close') }, // log emits in the Actions panel
  argTypes: { icon: iconArgType() }, // icon props → select with every icon
  // custom render only when you need slots or a wrapper
  render: (args) => ({
    components: { LpiSnackbar },
    setup: () => ({ args }),
    template: '<LpiSnackbar v-bind="args">Your changes have been saved.</LpiSnackbar>',
  }),
} satisfies Meta<typeof LpiSnackbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Closable: Story = { args: { closable: true } }
export const WithIcon: Story = { args: { type: 'success', icon: 'Check' } }
```

3. Run `yarn storybook`, check every story, the Docs page and both locales.
4. Run the checks listed in [Checking your stories](#checking-your-stories).

### Conventions (summary)

The full list is in `src/components/base/WritingStories.mdx`.

| Topic         | Rule                                                                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title         | `Base/<Folder>/<Component>`, PascalCase folders (`Base/Form/TextInput`).                                                                                                          |
| Story names   | Describe the state: `Default`, `Disabled`, `Loading`, `WithErrors`, `Empty`, `AsLink`, `Opened`…                                                                                  |
| Variants      | Cover the states someone would want to check: default, filled, disabled, loading, error, empty, long content, optional slots.                                                     |
| Emits         | `...emitsArgs('close', 'update:modelValue')`. Native clicks that fall through to the root element also use `emitsArgs('click')`. Callback props use `fn()` from `storybook/test`. |
| v-model       | `render: vModelRender(MyComponent)`, or `vModelRender(MyComponent, 'picture')` for `v-model:picture`.                                                                             |
| Icons         | `argTypes: { myIcon: iconArgType() }`. Browse the names in **Base/Media/IconImage → Gallery**.                                                                                    |
| Data          | Use `.storybook/mocks/fixtures.ts`. No faker and no remote images: stories must render the same on every load and offline.                                                        |
| Opened states | Menus, tooltips and pickers get an `Opened` story with a `play` function that clicks the trigger.                                                                                 |
| Layout        | `padded` by default. Use `parameters: { layout: 'fullscreen' }` for drawers, modals and pages. Wrap with a decorator giving `min-height` when a popup needs room.                 |
| i18n          | Don't hardcode translations of app keys. Literal labels passed as props are fine.                                                                                                 |
| Docs          | Autodocs is on globally. Add a JSDoc comment above `meta` or above a story to describe it. Opt out with `tags: ['!autodocs']`.                                                    |

### Typing pitfalls

- **`render` builds a required prop itself** (an `editor`, a `pagination`): declare a `StoryArgs` type
  and use `Meta<StoryArgs>` / `StoryObj<StoryArgs>` instead of `typeof meta`.
  See `PaginationButtonsV2.stories.ts`, `MenuBar.stories.ts`.
- **Generic components** (`<script setup generic="T">`, e.g. `LpiSelect`, `GroupButtonField`):
  declare `StoryArgs` and set `component: MyComponent as unknown as ConcreteComponent<StoryArgs>`.
- **Fall-through attributes** (`onClick`, `class`…) aren't part of the prop types: spread them
  (`...emitsArgs('click')`) instead of writing `onClick: fn()`, or TypeScript reports an excess property.

Stories are in `src/`, so they are type-checked by `yarn check-types` and linted by `yarn lint`.

<a id="mocking-context"></a>

## Mocking context (stores, API, editor…)

Each story gets a **fresh Nuxt app and a fresh Pinia**, so what you set up for one story never leaks into another.

| Need                                               | How                                                                                                                    |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Logged-in user (`usersStore.isConnected`)          | `decorators: [withConnectedUser()]`, or `withConnectedUser({ given_name: 'Grace' })` to override fields                |
| Anonymous visitor                                  | `decorators: [withAnonymousUser()]` (this is also the default)                                                         |
| Current organization                               | Applied globally (`code: 'STORYBOOK'`, languages `en`/`fr`). Override with `withOrganization({ … })`                   |
| Project categories store (`useProjectCategories`)  | `decorators: [withProjectCategories()]` (fixtures of `mocks/search.ts`), or `withProjectCategories([...])`             |
| Any other store state                              | `decorators: [withStores(({ users, organizations, globals, toaster }) => { … })]`                                      |
| A `Pagination` object                              | `storyPagination({ total: 10, current: 3 })` inside `render().setup()`                                                 |
| A TipTap `editor` prop                             | `useStoryEditor('<p>Hello</p>')` inside `render().setup()`, then `v-if="editor"` in the template                       |
| Images                                             | `imageFixture(id)`, `imagesFixture(n)`, `placeholderImage(label, { width, height, color })` (inline SVG)               |
| Browser APIs (`window.open`, `window.grecaptcha`…) | Stub them in `beforeEach` and return a cleanup function. See `SocialShareButton.stories.ts` and `Recaptcha.stories.ts` |

### Mocked modules

Modules with network or navigation side effects are registered in `.storybook/preview.ts` with
[`sb.mock`](https://storybook.js.org/docs/writing-stories/mocking-data-and-modules/mocking-modules), as **spies**
(the real implementation runs unless overridden) or **automocked** (every export is an empty `fn()`).
Their default behaviour for every story is set in `.storybook/mocks/api.ts`:

| Module                                                                                               | Default in Storybook                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/api/utils.ts` → `getFileFromURL`                                                                | resolves a `File` built from the URL (or from a placeholder image)                                                                                                    |
| `src/api/auth/auth.service.ts` → `goToKeycloakLoginPage`, `redirect`                                 | do nothing (never leave Storybook)                                                                                                                                    |
| `src/api/auth/cookie.service.ts` → `removeApiCookie` (automocked)                                    | resolves without calling the API. The users store calls it on creation (`checkExpiredToken`)                                                                          |
| `shared-projects-frontend/apis` → tags, classifications, categories, recommendations, search, follow | resolve fixtures of `.storybook/mocks/search.ts` (`installSearchApiMockDefaults`). Every other export of the package is still real: mock it before a story reaches it |

Override them in a single story:

```ts
import { getFileFromURL } from '~/api/utils'
import { mocked } from 'storybook/test'

export const FetchFails: Story = {
  beforeEach() {
    mocked(getFileFromURL).mockRejectedValue(new Error('network error'))
  },
}
```

To mock a **new** module, add it to `.storybook/preview.ts`. The path must be relative to `preview.ts`
and include the file extension: aliases like `~/` are **not** supported there.

```ts
sb.mock(import('../src/api/my-module.ts'), { spy: true })
```

Then set its safe default in `installApiMockDefaults()` (`.storybook/mocks/api.ts`).

## Checking your stories

Before opening a pull request:

```bash
yarn storybook          # open every new story, its Docs page, switch the locale
yarn build-storybook    # must succeed
yarn check-types        # stories are type-checked
yarn lint:js            # eslint on src/ (stories included)
yarn format             # prettier
```

`yarn build-storybook` passing is **not** enough: the static build bundles with Rollup, which converts CommonJS
dependencies by itself, while the dev server doesn't (see [Troubleshooting](#troubleshooting)).
Always open your stories with `yarn storybook` too.

Also check in the browser:

- no errors in the browser console or in the Storybook error overlay
- the **Network** tab shows no calls to the API, Keycloak or other external services
- **Actions** logs each event once (if it's logged twice, the handler is bound twice)
- the **Accessibility** panel doesn't report new obvious violations

## Maintenance

### When you change a component

- **New or renamed prop/emit**: update `args`, `argTypes` and `emitsArgs(...)` in its story. The Docs table updates by itself.
- **New visual state**: add a story for it.
- **New dependency on a store, API call or browser API**: mock it as described above. Never let a story hit a real backend.
- **Deleted component**: delete its `.stories.ts` too.

### Fixtures and helpers

- Put sample data reused by **several** stories in `.storybook/mocks/fixtures.ts`.
  Data used by a single story stays in that story file.
- Keep fixtures **deterministic**: no `Math.random`, `Date.now`, faker or remote URLs.
- When a new pattern shows up in several stories (a new kind of context, a new kind of prop),
  add a helper to `.storybook/utils.ts` or `.storybook/mocks/` and document it in `WritingStories.mdx` and in this file.

### Upgrading Storybook

The packages are pinned to matching versions:

| Package                                                       | Version   |
| ------------------------------------------------------------- | --------- |
| `storybook`, `@storybook/addon-docs`, `@storybook/addon-a11y` | `10.6.10` |
| `@nuxtjs/storybook`, `@storybook-vue/nuxt`                    | `10.0.4`  |

- **Upgrade them together**: `@storybook-vue/nuxt` declares a peer range on `storybook`.
- **Stay on v10 of the Nuxt integration while the app is on Nuxt 3.** `@nuxtjs/storybook` / `@storybook-vue/nuxt` v11 require Nuxt 4.
  After the Nuxt 4 migration, v11 also brings CSF factories (`defineMain` / `definePreview`), `mockNuxtImport`
  and per-story runtime config. Consider migrating stories with `npx storybook automigrate csf-factories`.
- `@storybook-vue/nuxt@10` installs its own `@nuxt/vite-builder` 4.x, `vue-router` 5 and `vite` 8 under
  `node_modules/@storybook-vue/nuxt/node_modules` (and hoists `vite` 8 to the root).
  The app keeps using its own Vite version through `@nuxt/vite-builder` 3.x. If something odd happens after an install,
  check `yarn why vite`.
- After any upgrade: run `yarn build-storybook`, `yarn check-types`, `yarn test:unit` and `yarn build`.

### Adding Storybook to CI (optional)

`yarn build-storybook` can be added to `.github/workflows/lint-and-test.yml` to catch broken stories:

```yaml
- name: Build Storybook
  run: yarn build-storybook
```

## Known limitations

- **Runtime config**: `@storybook-vue/nuxt@10` bakes the **defaults** from `nuxt.config.ts` (`runtimeConfig`, mostly empty strings)
  into the preview, and they can't be changed per story. `appPublicBinariesPrefix` is therefore `''`, so `usePublicURL()` leaves
  `data:` and absolute URLs untouched, but app images under `/public-assets/…` (patatoids, default pictures) are not available.
  No `.env` value is ever bundled.
- **Fonts**: the Ubuntu font is loaded from `/public-assets/fonts`, which isn't part of this repository. Storybook falls back to system fonts.
- **Router**: `NuxtLink` works, but navigating happens inside the preview iframe. Components rendering `<NuxtPage>` (`TabsLayout` in `routerView` mode) can't be shown.
- **Collaborative editor**: `TipTapCollaborativeEditor` needs a Hocuspocus WebSocket server and has no story.
  Its status sub-components do.
- **Teleports**: modals teleport to `<body>`. Use `layout: 'fullscreen'` so they display properly.

## Troubleshooting

**`The requested module '…' doesn't provide an export named: '…'` / `require is not defined` in `yarn storybook`**

A CommonJS dependency is served to the browser without being converted to ESM.
`@storybook-vue/nuxt` disables Vite's dependency discovery (`optimizeDeps.noDiscovery: true`), so the dev server only
pre-bundles the packages listed explicitly. The static build (`yarn build-storybook`) isn't affected.

Fix: add the package (the import path from the error, e.g. `highlight.js/lib/core`) to `CJS_DEPS` in `.storybook/main.ts`.
If the path in the error points inside **`shared-projects-frontend`'s own `node_modules`** (you use `IMPORT_SHARED_PACKAGE_OVERRIDE`),
also add the package name to `SHARED_PACKAGE_DEPS`: it makes the shared package use this project's copy, which the dev server can pre-bundle.
Restart `yarn storybook` afterwards. If it still fails, delete the cache in `node_modules/.cache/storybook`.

**`ReferenceError: X is not defined` when a story loads (e.g. `$fetch is not defined`)**

An app module reads a global at **import** time (top-level code), and that global isn't defined yet in Storybook.
Define it in `.storybook/globals.ts`, which runs before any app module.
If the global only exists in the real app because of a Nuxt plugin, prefer guarding that code with the `STORYBOOK` check instead.

**`Could not load ../shared-projects-frontend/dist/...` when starting or building**

Your `.env` sets `IMPORT_SHARED_PACKAGE_OVERRIDE` to a local checkout of `shared-projects-frontend` that doesn't exist (or isn't built).
Build that checkout, or run without the override:

```bash
IMPORT_SHARED_PACKAGE_OVERRIDE= ENV_FILE=none yarn storybook
```

**`Adding different instances of a keyed plugin (plugin$)` in an editor story**

Two copies of `prosemirror-state` are loaded. The Nuxt config dedupes them (`vite.resolve.dedupe`), so this shouldn't happen
in Storybook. If it does after a dependency upgrade, check `yarn why prosemirror-state`.

**`$t is not a function` / a store is undefined**

The component is rendered outside the Nuxt app. This happens when stories are imported with `composeStories`
from `@storybook/vue3-vite` in a plain Vitest test. In Storybook itself, check that the story imports types from
`@storybook-vue/nuxt` and that `framework` in `.storybook/main.ts` is still `@storybook-vue/nuxt`.

**A story calls the real API or redirects to Keycloak**

The module isn't mocked. Register it with `sb.mock` in `.storybook/preview.ts` (see [Mocked modules](#mocked-modules)),
or guard the plugin responsible with `import.meta.env.STORYBOOK`.

**`mocked(...).mockImplementation is not a function`**

The module passed to `mocked()` isn't actually mocked in the page: Storybook mocked a different file than the one the app loads.

- **A file of `shared-projects-frontend`.** `sb.mock` resolves package paths through `node_modules`, ignoring Vite aliases such as `IMPORT_SHARED_PACKAGE_OVERRIDE`.
  To fix it, add the import path (e.g. `shared-projects-frontend/apis`) to `MOCKED_SHARED_MODULES` in `.storybook/main.ts`.
  It is then always loaded from `node_modules` in Storybook, and pre-bundled, because in `yarn storybook` a package is only mocked when Vite pre-bundles it.
- **Any other npm package.** Add it to `optimizeDeps.include` in `.storybook/main.ts` for the same reason.

Restart `yarn storybook` afterwards.

**A popup / menu is cut off**

Add a decorator giving the story room: `decorators: [() => ({ template: '<div style="min-height: 240px"><story /></div>' })]`.
