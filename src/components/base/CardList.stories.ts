import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import BasicCard from './BasicCard.vue'
import CardList from './CardList.vue'

const items = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Project #${i + 1}`,
  picture: placeholderImage(`#${i + 1}`, { width: 200, height: 200 }),
}))

/** Grid / list of cards; each item is rendered by the scoped default slot `{ item, mode }`. */
const meta = {
  title: 'Base/CardList',
  component: CardList,
  args: { items, isLoading: false, limit: 12, switchableDisplay: false },
  render: (args) => ({
    components: { CardList, BasicCard },
    setup: () => ({ args }),
    template: `
      <CardList v-bind="args">
        <template #default="{ item, mode }">
          <BasicCard :mode="mode">
            <img :src="item.picture" alt="" class="picture picture-project" />
            <div class="card-title">{{ item.title }}</div>
          </BasicCard>
        </template>
      </CardList>`,
  }),
} satisfies Meta<typeof CardList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Grid / list switcher (the choice is saved in localStorage). */
export const SwitchableDisplay: Story = {
  args: { switchableDisplay: true },
}

/** Skeleton cards while loading (`limit` of them). */
export const Loading: Story = {
  args: { isLoading: true, limit: 6 },
}

export const Empty: Story = {
  args: { items: [] },
}

export const CustomEmpty: Story = {
  args: { items: [] },
  render: (args) => ({
    components: { CardList },
    setup: () => ({ args }),
    template: `
      <CardList v-bind="args">
        <template #empty><p>No project matches your search.</p></template>
      </CardList>`,
  }),
}
