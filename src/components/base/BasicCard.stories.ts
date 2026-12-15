import { longText, placeholderImage, shortText } from '~~/.storybook/mocks/fixtures'
import IconImage from '~/components/base/media/IconImage.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import BasicCard from './BasicCard.vue'

const picture = placeholderImage('Project', { width: 200, height: 200 })

/**
 * Card shell used by project / user / group cards. Content uses the shared
 * classes `picture`, `card-type`, `card-title`, `description text-limit`.
 */
const meta = {
  title: 'Base/BasicCard',
  component: BasicCard,
  args: { mode: 'card', lineClamp: 6, isInactive: false, ...emitsArgs('click') },
  argTypes: {
    mode: { control: 'inline-radio', options: ['card', 'list'] },
  },
  render: (args) => ({
    components: { BasicCard, IconImage },
    setup: () => ({ args, picture, shortText }),
    template: `
      <BasicCard v-bind="args">
        <img :src="picture" alt="" class="picture picture-project" />
        <div class="text-wrapper">
          <div class="card-type">Project</div>
          <div class="card-title">Ocean clean-up</div>
          <div class="description text-limit">{{ shortText }}</div>
        </div>
      </BasicCard>`,
  }),
} satisfies Meta<typeof BasicCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ListMode: Story = {
  args: { mode: 'list' },
}

/** With `toLink` the card is a NuxtLink. */
export const AsLink: Story = {
  args: { toLink: { path: '/projects/ocean-clean-up' } },
}

export const Inactive: Story = {
  args: { isInactive: true },
}

/** Long description truncated after `lineClamp` lines. */
export const LongDescription: Story = {
  args: { lineClamp: 3 },
  render: (args) => ({
    components: { BasicCard, IconImage },
    setup: () => ({ args, picture, longText }),
    template: `
      <BasicCard v-bind="args">
        <img :src="picture" alt="" class="picture picture-project" />
        <div class="card-title">Ocean clean-up</div>
        <div class="description text-limit">{{ longText }}</div>
      </BasicCard>`,
  }),
}

/** `actions-left` / `actions-right` slots and a footer. */
export const WithActionsAndFooter: Story = {
  render: (args) => ({
    components: { BasicCard, IconImage },
    setup: () => ({ args, picture, shortText }),
    template: `
      <BasicCard v-bind="args">
        <template #actions-left><IconImage name="HeartOutline" class="icon" /></template>
        <template #actions-right><IconImage name="Star" class="icon" /></template>
        <img :src="picture" alt="" class="picture picture-project" />
        <div class="card-title">Ocean clean-up</div>
        <div class="description text-limit">{{ shortText }}</div>
        <template #footer><div style="padding: 12px; font-size: 12px">12 members</div></template>
      </BasicCard>`,
  }),
}
