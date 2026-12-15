/**
 * Browser globals that app modules read when they are imported.
 *
 * This file is loaded before any other preview module (see `previewAnnotations` in main.ts).
 *
 * - `$fetch`: Nuxt defines it before any app code runs. @storybook-vue/nuxt only defines it
 *   when the first story renders (`ensureGlobalFetch` in its preview), after the app plugins
 *   and stores were imported. `src/main.ts` (→ `initializeClientApi`) and
 *   `shared-projects-frontend/apis` read it at import time and would throw
 *   "$fetch is not defined". Same value as `ensureGlobalFetch`, which keeps ours.
 */
import { $fetch } from 'ofetch'

globalThis.$fetch ||= $fetch.create({ baseURL: '/' }) as typeof globalThis.$fetch
