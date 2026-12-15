import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import SdgsFilter from './SdgsFilter.vue'

/**
 * Grid of the 17 SDGs; clicking one toggles its id in the v-model.
 * (SDG images come from the public binaries bucket, unavailable in Storybook.)
 */
const meta = {
  title: 'Search/Filters/SdgsFilter',
  component: SdgsFilter,
  render: vModelRender(SdgsFilter),
  args: { modelValue: [], ...emitsArgs('update:modelValue') },
} satisfies Meta<typeof SdgsFilter>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithSelection: Story = {
  args: { modelValue: [3, 13, 14] },
}
