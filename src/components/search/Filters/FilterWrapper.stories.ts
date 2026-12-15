import { emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FilterWrapper from './FilterWrapper.vue'
import FilterValue from './FilterValue.vue'

/**
 * Section of the filters drawer: a `header` slot and a body (default slot)
 * shown when `hasFilters`. When toggleable, clicking the header emits
 * `toogle-filter` with the `filterKey`.
 */
const meta = {
  title: 'Search/Filters/FilterWrapper',
  component: FilterWrapper,
  args: {
    filterKey: 'categories',
    isToggleable: false,
    hasFilters: true,
    ...emitsArgs('toogle-filter'),
  },
  argTypes: { rightIcon: iconArgType() },
  render: (args) => ({
    components: { FilterWrapper, FilterValue },
    setup: () => ({ args }),
    template: `
      <FilterWrapper v-bind="args">
        <template #header>Categories</template>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap">
          <FilterValue label="Environment" icon="Close" />
          <FilterValue label="Education" icon="Close" />
        </div>
      </FilterWrapper>`,
  }),
} satisfies Meta<typeof FilterWrapper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Clickable header with a chevron. */
export const Toggleable: Story = {
  args: { isToggleable: true },
}

/** Nothing selected: only the header is shown. */
export const NoFilters: Story = {
  args: { isToggleable: true, hasFilters: false },
}

export const CustomIcon: Story = {
  args: { isToggleable: true, rightIcon: 'Pen' },
}
