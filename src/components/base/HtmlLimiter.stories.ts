import { longText, richHtmlFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import HtmlLimiter from './HtmlLimiter.vue'
import { computed } from 'vue'

// story args: `containerHeight` sizes the flex container the limiter must live in
type StoryArgs = {
  html: string
  tag?: string
  ellipsis?: string
  stripedTags?: string[]
  preprocess?: boolean
  containerHeight: number
  onComputing?: () => void
  onComputed?: (payload: { height: number; croppedHtml: string }) => void
}

/**
 * Crops rich HTML so it fits its container, adding an ellipsis.
 * It must be placed in a flex container with a constrained height
 * (here a dashed box sized by the `containerHeight` story control).
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/HtmlLimiter',
  component: HtmlLimiter,
  args: {
    html: `<p>${longText}</p><p>${longText}</p>`,
    containerHeight: 100,
    ...emitsArgs('computing', 'computed'),
  },
  argTypes: {
    containerHeight: {
      control: { type: 'number', min: 20, step: 10 },
      description: 'story only: height (px) of the flex container',
    },
    tag: { control: 'select', options: ['div', 'h1', 'h2', 'h3', 'p'] },
  },
  render: (args) => ({
    components: { HtmlLimiter },
    setup() {
      const props = computed(() => {
        const { containerHeight: _h, ...rest } = args
        return rest
      })
      return { args, props }
    },
    template: `
      <div
        :style="{ display: 'flex', flexDirection: 'column', height: args.containerHeight + 'px', maxWidth: '400px', border: '1px dashed #999' }"
      >
        <HtmlLimiter v-bind="props" />
      </div>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

/** Content shorter than the container: kept as is, no ellipsis. */
export const ShortContent: Story = {
  args: { html: '<p>Clean up the beaches of the Atlantic coast.</p>' },
}

/** Rich editor HTML (heading, list, quote, code) cropped to fit. */
export const RichHtml: Story = {
  args: { html: richHtmlFixture, containerHeight: 140 },
}

/** Some tags are removed before cropping (here headings and quotes). */
export const StrippedTags: Story = {
  args: { html: richHtmlFixture, stripedTags: ['h2', 'blockquote'], containerHeight: 140 },
}

export const CustomEllipsis: Story = {
  args: { ellipsis: ' [read more]' },
}

/** Rendered as a title tag. */
export const AsHeading: Story = {
  args: {
    tag: 'h3',
    html: 'A very long announcement title that will not fit on the two lines available here',
    containerHeight: 50,
  },
}
