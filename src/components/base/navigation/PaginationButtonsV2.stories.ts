import { storyPagination } from '~~/.storybook/mocks/pagination'
import PaginationButtonsV2 from './PaginationButtonsV2.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

// story args: `pagination` is built from total/current in render()
type StoryArgs = {
  total: number
  current: number
  hideEmpty?: boolean
  disable?: boolean
}

const meta: Meta<StoryArgs> = {
  title: 'Base/Navigation/PaginationButtonsV2',
  component: PaginationButtonsV2,
  args: { total: 10, current: 1, hideEmpty: true, disable: false },
  argTypes: {
    total: { control: { type: 'number', min: 0 }, description: 'story only: number of pages' },
    current: { control: { type: 'number', min: 1 }, description: 'story only: initial page' },
  },
  render: (args) => ({
    components: { PaginationButtonsV2 },
    setup() {
      // re-created on args change: Storybook remounts the story
      const pagination = storyPagination({ total: args.total, current: args.current })
      return { args, pagination }
    },
    template: `
      <div>
        <PaginationButtonsV2 :pagination="pagination" :hide-empty="args.hideEmpty" :disable="args.disable" />
        <p style="margin-top: 1rem">current page: {{ pagination.current }}</p>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const FirstPage: Story = {}

export const MiddlePage: Story = {
  args: { current: 5 },
}

export const LastPage: Story = {
  args: { current: 10 },
}

export const FewPages: Story = {
  args: { total: 3 },
}

export const SinglePageHidden: Story = {
  args: { total: 1 },
}

export const SinglePageShown: Story = {
  args: { total: 1, hideEmpty: false },
}

export const Disabled: Story = {
  args: { current: 3, disable: true },
}
