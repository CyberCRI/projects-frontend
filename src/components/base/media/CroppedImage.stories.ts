import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import CroppedImage from './CroppedImage.vue'

const BOX_WIDTH = 240

/**
 * Image fitted into a crop area of aspect `ratio`, using the crop values
 * (`scale_x/y`, `left/top` in %) saved by the image editor. Shows a skeleton
 * until the image has loaded. It fills its parent: the stories wrap it in a
 * box of width 240px and height `240 / ratio`.
 */
const meta = {
  title: 'Base/Media/CroppedImage',
  component: CroppedImage,
  args: {
    src: placeholderImage('Photo', { width: 400, height: 300 }),
    alt: 'Sample photo',
    ratio: 1,
    ...emitsArgs('load', 'error'),
  },
  render: (args) => ({
    components: { CroppedImage },
    setup: () => ({ args, BOX_WIDTH }),
    template: `
      <div :style="{ width: BOX_WIDTH + 'px', height: BOX_WIDTH / (args.ratio || 1) + 'px', border: '1px dashed #999' }">
        <CroppedImage v-bind="args" />
      </div>`,
  }),
} satisfies Meta<typeof CroppedImage>

export default meta
type Story = StoryObj<typeof meta>

/** No `imageSizes`: neutral crop (scale 1, no offset). */
export const Default: Story = {}

/** Zoomed and shifted crop, as saved by the image editor. */
export const WithCrop: Story = {
  args: {
    imageSizes: { natural_ratio: 4 / 3, scale_x: 1.5, scale_y: 1.5, left: -20, top: -10 },
  },
}

export const Contain: Story = {
  args: { contain: true },
}

/** Wide crop area (16:9), e.g. a project header. */
export const WideRatio: Story = {
  args: {
    ratio: 16 / 9,
    imageSizes: { natural_ratio: 4 / 3, scale_x: 1, scale_y: 1, left: 0, top: 0 },
  },
}

/** No `src`: the `error` event is emitted on mount and the skeleton stays. */
export const NoSource: Story = {
  args: { src: null },
}

/** Skeleton tinted with `loadingColor` while there is no image. */
export const LoadingColor: Story = {
  args: { src: null, loadingColor: '#b9e4e0' },
}
