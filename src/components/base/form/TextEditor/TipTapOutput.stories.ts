import { placeholderImage, richHtmlFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TipTapOutput from './TipTapOutput.vue'

const TABLE = `
<table>
  <tbody>
    <tr><th><p>Item</p></th><th><p>Cost</p></th><th><p>Status</p></th></tr>
    <tr><td><p>Sensors</p></td><td><p>1 200 €</p></td><td><p>Ordered</p></td></tr>
    <tr><td><p>Boat rental</p></td><td><p>3 000 €</p></td><td><p>Pending</p></td></tr>
  </tbody>
</table>`.trim()

const CODE = `<pre class="lpi-code-block theme-dark tab-2 language-javascript"><code class="language-javascript">function greet(name) {
  return \`Hello \${name}!\`
}</code></pre>`

const IMAGE = `<p><img class=" custom-image-medium" src="${placeholderImage('Team', { width: 800, height: 400 })}" alt="Team"></p>`

/**
 * Read-only display of editor HTML (`v-html`). After each render it wraps
 * tables for scrolling, wraps legacy videos and highlights code blocks.
 */
const meta = {
  title: 'Base/Form/TextEditor/TipTapOutput',
  component: TipTapOutput,
  args: { content: richHtmlFixture },
} satisfies Meta<typeof TipTapOutput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithTable: Story = {
  args: { content: `<p>Project budget:</p>${TABLE}` },
}

export const WithCodeBlock: Story = {
  args: { content: `<p>Example:</p>${CODE}` },
}

export const WithImage: Story = {
  args: { content: `<p>Team picture:</p>${IMAGE}` },
}

export const Empty: Story = {
  args: { content: '' },
}
