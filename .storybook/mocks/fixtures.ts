/**
 * Deterministic sample data for stories.
 *
 * Unlike tests/factories (faker, random on each run), values here are fixed so
 * stories render identically every time and can be compared visually.
 * Images are inline SVG data URIs: no network access needed.
 */
import type { ImageModel, UserModel } from 'shared-projects-frontend/models'
import type { GroupOption } from '~/components/base/button/GroupButton.vue'
import type { ErrorObject } from '@vuelidate/core'
import type { LpiDate } from '~/interfaces/utils'

// ---------------------------------------------------------------------------
// images
// ---------------------------------------------------------------------------

const PALETTE = ['#1d727c', '#ce5534', '#00dba7', '#4a4a4a', '#f6c344', '#5b7bd5']

/** Inline SVG placeholder (colored block with centered label). */
export function placeholderImage(
  label = 'Image',
  { width = 400, height = 300, color = PALETTE[0] } = {}
): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="100%" height="100%" fill="${color}"/>` +
    `<text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="${Math.round(height / 8)}" text-anchor="middle" dominant-baseline="middle">${label}</text>` +
    `</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** ImageModel as returned by the API, with every variation pointing to a placeholder. */
export function imageFixture(id = 1, overrides: Partial<ImageModel> = {}): ImageModel {
  const color = PALETTE[(id - 1) % PALETTE.length]
  const src = placeholderImage(`#${id}`, { color })
  return {
    id,
    name: `image-${id}.png`,
    url: src,
    file: src,
    width: 400,
    height: 300,
    natural_ratio: 400 / 300,
    scale_x: 1,
    scale_y: 1,
    left: 0,
    top: 0,
    variations: { full: src, large: src, medium: src, original: src, small: src },
    ...overrides,
  } as ImageModel
}

export function imagesFixture(count = 6): ImageModel[] {
  return Array.from({ length: count }, (_, i) => imageFixture(i + 1))
}

// ---------------------------------------------------------------------------
// users
// ---------------------------------------------------------------------------

export function userFixture(overrides: Partial<UserModel> = {}): UserModel {
  return {
    id: 42,
    slug: 'ada-lovelace',
    given_name: 'Ada',
    family_name: 'Lovelace',
    email: 'ada@example.org',
    description: 'Mathematician and writer, first computer programmer.',
    roles: [],
    permissions: [],
    profile_picture: imageFixture(42, { name: 'ada.png' }),
    researcher: null,
    privacy_settings: {
      email: 'org',
      mobile_phone: 'org',
      profile_picture: 'org',
      publication_status: 'org',
      skills: 'org',
      socials: 'org',
    },
    modules: { notifications: 3 },
    ...overrides,
  } as unknown as UserModel
}

// ---------------------------------------------------------------------------
// form helpers
// ---------------------------------------------------------------------------

/** Vuelidate-like errors, as consumed by FieldErrors / Field / TextInput... */
export function errorsFixture(...messages: string[]): ErrorObject[] {
  return messages.map((message, i) => ({
    $propertyPath: 'field',
    $property: 'field',
    $validator: `validator${i}`,
    $message: message,
    $params: {},
    $pending: false,
    $response: null,
    $uid: `field-validator${i}`,
  }))
}

export const groupOptionsFixture: GroupOption[] = [
  { value: 'projects', label: 'Projects' },
  { value: 'people', label: 'People' },
  { value: 'groups', label: 'Groups' },
]

export const iconGroupOptionsFixture: GroupOption[] = [
  { value: 'grid', iconName: 'DotsGrid', title: 'Grid' },
  { value: 'list', iconName: 'ListUnordered', title: 'List' },
]

/** Options for LpiSelect / LpiDropDown-like components. */
export const selectOptionsFixture = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'de', label: 'Deutsch' },
]

// ---------------------------------------------------------------------------
// misc
// ---------------------------------------------------------------------------

export const dateFixture: LpiDate = '2026-03-14T09:30:00Z'
export const dateRangeFixture: LpiDate = ['2026-03-14T09:30:00Z', '2026-03-21T17:00:00Z']

export const breadcrumbsFixture = [
  { name: 'Home', route: { path: '/' } },
  { name: 'Projects', route: { path: '/search/projects' } },
  { name: 'Ocean clean-up', route: { path: '/projects/ocean-clean-up' } },
]

export const shortText = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'

export const longText =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. ' +
  'Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. ' +
  'Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. ' +
  'Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia ' +
  'nostra, per inceptos himenaeos. Curabitur sodales ligula in libero. Sed dignissim lacinia nunc.'

/** Rich HTML as produced by the TipTap editor. */
export const richHtmlFixture = `
<h2>Project description</h2>
<p>This is a <strong>bold</strong> statement, an <em>emphasis</em> and a <a href="https://example.org">link</a>.</p>
<ul><li>First item</li><li>Second item</li></ul>
<blockquote><p>A quote worth remembering.</p></blockquote>
<pre class="lpi-code-block theme-dark tab-2 language-javascript"><code class="language-javascript">const answer = 42</code></pre>
`.trim()

/** Options for LpiDropDown / LpiDropDownElement(Button): `{ id, label, value, children? }`. */
export const dropDownOptionsFixture = [
  { id: 1, label: 'Research project', value: 'research' },
  { id: 2, label: 'Student project', value: 'student' },
  {
    id: 3,
    label: 'Entrepreneurship',
    value: 'entrepreneurship',
    children: [
      { id: 31, label: 'Startup', value: 'startup' },
      { id: 32, label: 'Social business', value: 'social-business' },
    ],
  },
  { id: 4, label: 'Citizen science', value: 'citizen-science' },
]
