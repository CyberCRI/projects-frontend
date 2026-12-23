import { storyPagination } from '~~/.storybook/mocks/pagination'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { useArgs } from 'storybook/preview-api'
import { emitsArgs } from '~~/.storybook/utils'
import ListFilter from './ListFilter.vue'

// story args: `pagination` is built in render() when `withPagination` is set
type StoryArgs = {
  modelValue: string
  withPagination: boolean
  onSearch?: () => void
  'onUpdate:modelValue'?: (value: string) => void
}

/**
 * Search bar of list pages, with an optional "results per page" select
 * bound to a `usePagination` object.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/ListFilter',
  component: ListFilter,
  args: {
    modelValue: '',
    withPagination: false,
    ...emitsArgs('search', 'update:modelValue'),
  },
  argTypes: {
    withPagination: { description: 'story only: pass a pagination object' },
  },
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { ListFilter },
      setup() {
        const pagination = args.withPagination ? storyPagination({ total: 5 }) : null
        const onUpdate = (value: string) => {
          args['onUpdate:modelValue']?.(value)
          updateArgs({ modelValue: value })
        }
        return { args, pagination, onUpdate }
      },
      template: `
        <ListFilter
          :model-value="args.modelValue"
          :pagination="pagination"
          @update:model-value="onUpdate"
          @search="args.onSearch"
        />`,
    }
  },
  // leave room for the opened "results per page" list
  decorators: [() => ({ template: '<div style="min-height: 260px"><story /></div>' })],
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const Filled: Story = {
  args: { modelValue: 'ocean' },
}

export const WithPagination: Story = {
  args: { withPagination: true },
}
