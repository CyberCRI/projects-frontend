import { longText, richHtmlFixture, shortText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import ContentExpandable from './ContentExpandable.vue'
import { emitsArgs } from '~~/.storybook/utils'

const longHtml = `${richHtmlFixture}<p>${longText}</p><p>${longText}</p>`

/**
 * Truncates its content to `heightLimit` px with a "See more" toggle. The
 * content is either the `description` HTML or the default slot.
 */
const meta = {
  title: 'Base/ContentExpandable',
  component: ContentExpandable,
  args: {
    description: longHtml,
    heightLimit: 150,
    hideSeeMore: false,
    ...emitsArgs('limited', 'expanded'),
  },
} satisfies Meta<typeof ContentExpandable>

export default meta
type Story = StoryObj<typeof meta>

/** Long content, collapsed. */
export const Default: Story = {}

export const Opened: Story = {
  args: { opened: true },
}

/** Content shorter than `heightLimit`: no toggle. */
export const ShortContent: Story = {
  args: { description: `<p>${shortText}</p>` },
}

export const CustomLabels: Story = {
  args: { seeMoreLabel: 'Read the full description', seeLessLabel: 'Collapse' },
}

export const HideSeeMore: Story = {
  args: { hideSeeMore: true },
}

/** Any content can be passed in the default slot instead of `description`. */
export const SlotContent: Story = {
  args: { description: undefined, heightLimit: 80 },
  render: (args) => ({
    components: { ContentExpandable },
    setup: () => ({ args, longText }),
    template: `
      <ContentExpandable v-bind="args">
        <p v-for="i in 3" :key="i">{{ longText }}</p>
      </ContentExpandable>`,
  }),
}
