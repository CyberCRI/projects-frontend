import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import ImageResizer from './ImageResizer.vue'

/**
 * Crop area (croppr) used by ImageEditor. Drag / resize the selection;
 * the resulting sizes are exposed with `defineExpose({ imageSizes })`.
 */
const meta = {
  title: 'Base/Form/ImageResizer',
  component: ImageResizer,
  args: {
    image: placeholderImage('Crop me', { width: 800, height: 500 }),
    ratio: 1,
    ...emitsArgs('invalid-image-size'),
  },
  decorators: [() => ({ template: '<div style="width: 480px; height: 320px"><story /></div>' })],
} satisfies Meta<typeof ImageResizer>

export default meta
type Story = StoryObj<typeof meta>

/** Square crop, centered. */
export const Default: Story = {}

export const RoundShape: Story = {
  args: { roundShape: true },
}

/** 16:9 header crop. */
export const WideRatio: Story = {
  args: { ratio: 16 / 9 },
}

/** Tall image in a wide container. */
export const PortraitImage: Story = {
  args: { image: placeholderImage('Portrait', { width: 400, height: 800, color: '#ce5534' }) },
}

/** Restores a previous crop (`imageSizes` as stored by the API). */
export const ExistingCrop: Story = {
  args: { imageSizes: { scale_x: 2, scale_y: 2, left: -25, top: -10, natural_ratio: 1.6 } },
}
