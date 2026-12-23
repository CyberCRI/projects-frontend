import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { shortText } from '~~/.storybook/mocks/fixtures'
import FetchLoader from './FetchLoader.vue'

const STATUSES = ['idle', 'pending', 'success', 'error'] as const

/**
 * Wrapper around a `useFetch` status: loader while pending, error message on
 * error, the default slot otherwise. A 404 `error` redirects to the 404 page
 * (not shown here).
 */
const meta = {
  title: 'Base/FetchLoader',
  component: FetchLoader,
  args: { status: 'success', withData: false, onlyError: false, skeleton: false },
  argTypes: {
    status: { control: 'inline-radio', options: STATUSES },
  },
  render: (args) => ({
    components: { FetchLoader },
    setup: () => ({ args, shortText }),
    template: `
      <FetchLoader v-bind="args">
        <div>
          <h3 class="skeletons-text">Ocean clean-up</h3>
          <p class="skeletons-text">{{ shortText }}</p>
        </div>
      </FetchLoader>`,
  }),
} satisfies Meta<typeof FetchLoader>

export default meta
type Story = StoryObj<typeof meta>

/** Loaded: the slot content is shown. */
export const Default: Story = {}

export const Loading: Story = {
  args: { status: 'pending' },
}

export const LoadingCustomLabel: Story = {
  args: { status: 'pending', label: 'Loading projects…' },
}

export const ErrorState: Story = {
  args: { status: 'error' },
}

export const CustomError: Story = {
  args: { status: 'error' },
  render: (args) => ({
    components: { FetchLoader },
    setup: () => ({ args }),
    template: `
      <FetchLoader v-bind="args">
        <template #error><p>This project could not be loaded, please retry later.</p></template>
      </FetchLoader>`,
  }),
}

/** `skeleton` + `withData`: the content stays visible, rendered as skeletons while pending. */
export const Skeleton: Story = {
  args: { status: 'pending', withData: true, skeleton: true },
}

/** Several statuses at once: any pending one shows the loader (an error would win). */
export const MultipleStatuses: Story = {
  args: { status: ['success', 'pending'] },
}
