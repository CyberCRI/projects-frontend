import { imageFixture, placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CroppedApiImage from './CroppedApiImage.vue'
import { emitsArgs } from '~~/.storybook/utils'

const BOX_WIDTH = 240
const DEFAULT_PICTURE = placeholderImage('Default', { color: '#4a4a4a' })

/**
 * `CroppedImage` fed with an API `ImageModel`: picks the `pictureSize`
 * variation and its crop values, and falls back to `defaultPicture` when
 * there is no picture or it fails to load. It fills its parent: the stories
 * wrap it in a box of width 240px and height `240 / ratio`.
 */
const meta = {
  title: 'Base/Media/CroppedApiImage',
  component: CroppedApiImage,
  args: {
    pictureData: imageFixture(1),
    pictureSize: 'medium',
    defaultPicture: DEFAULT_PICTURE,
    alt: 'Project picture',
    ratio: 1,
    ...emitsArgs('load', 'error'),
  },
  argTypes: {
    pictureSize: {
      control: 'select',
      options: ['small', 'medium', 'large', 'full', 'original'],
    },
  },
  render: (args) => ({
    components: { CroppedApiImage },
    setup: () => ({ args, BOX_WIDTH }),
    template: `
      <div :style="{ width: BOX_WIDTH + 'px', height: BOX_WIDTH / (args.ratio || 1) + 'px', border: '1px dashed #999' }">
        <CroppedApiImage v-bind="args" />
      </div>`,
  }),
} satisfies Meta<typeof CroppedApiImage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Crop values saved with the picture (zoomed and shifted). */
export const WithCrop: Story = {
  args: {
    pictureData: imageFixture(2, { scale_x: 1.6, scale_y: 1.6, left: -25, top: -15 }),
  },
}

export const Contain: Story = {
  args: { contain: true, ratio: 16 / 9 },
}

/** No picture: `defaultPicture` is shown. */
export const NoPicture: Story = {
  args: { pictureData: null },
}

/** The picture fails to load: `error` is emitted and `defaultPicture` replaces it. */
export const BrokenPicture: Story = {
  args: {
    pictureData: imageFixture(3, {
      variations: {
        ...imageFixture(3).variations,
        medium: 'data:image/png;base64,',
      },
    }),
  },
}
