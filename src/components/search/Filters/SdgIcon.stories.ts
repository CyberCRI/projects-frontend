import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import SdgIcon from './SdgIcon.vue'

/**
 * Selectable SDG logo (`full` = localized square tile, `short` = round logo).
 * Clicking it emits `toggled` with the SDG id.
 *
 * Images are loaded from the public binaries bucket (`/sdgs/...`), which is not
 * available in Storybook: the SDG color is shown instead.
 */
const meta = {
  title: 'Search/Filters/SdgIcon',
  component: SdgIcon,
  args: { sdgId: 13, logo: 'full', selected: false, ...emitsArgs('toggled') },
  argTypes: {
    sdgId: { control: { type: 'number', min: 1, max: 17 } },
    logo: { control: 'inline-radio', options: ['full', 'short'] },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof SdgIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = {
  args: { selected: true },
}

export const ShortLogo: Story = {
  args: { logo: 'short', sdgId: 3 },
}
