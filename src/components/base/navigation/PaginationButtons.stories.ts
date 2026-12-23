import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import PaginationButtons from './PaginationButtons.vue'
import { fn } from 'storybook/test'

// story args: `pagination` (the API `first` / `previous` / `next` / `last` URLs) is built from
// total/current in render(); the story follows the emitted URL to stay interactive
type StoryArgs = {
  total: number
  current: number
  'onUpdate-pagination'?: (url: string) => void
}

const pageUrl = (page: number) => `/v1/organization/default/tag/?page=${page}`

/**
 * Legacy pagination (Options API) driven by the API `first` / `previous` / `next` / `last`
 * URLs: emits `update-pagination` with the URL to load. Only the neighbour, first and last
 * pages are clickable. Prefer `PaginationButtonsV2` with `usePagination`.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Navigation/PaginationButtons',
  component: PaginationButtons,
  args: { total: 10, current: 1, 'onUpdate-pagination': fn() },
  argTypes: {
    total: { control: { type: 'number', min: 1 }, description: 'number of pages' },
    current: { control: { type: 'number', min: 1 }, description: 'current page' },
  },
  render: (args) => ({
    components: { PaginationButtons },
    setup() {
      const current = ref(args.current)
      const pagination = computed(() => ({
        first: pageUrl(1),
        previous: current.value > 1 ? pageUrl(current.value - 1) : null,
        next: current.value < args.total ? pageUrl(current.value + 1) : null,
        last: pageUrl(args.total),
      }))
      const onUpdate = (url: string | null) => {
        args['onUpdate-pagination']?.(url)
        const page = Number(new URL(url ?? '', 'http://localhost').searchParams.get('page'))
        if (page) current.value = page
      }
      return { args, current, pagination, onUpdate }
    },
    template: `
      <PaginationButtons
        :current="current"
        :total="args.total"
        :pagination="pagination"
        @update-pagination="onUpdate"
      />`,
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
  args: { total: 3, current: 2 },
}

export const SinglePage: Story = {
  args: { total: 1 },
}
