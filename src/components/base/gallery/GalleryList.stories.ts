import { imageFixture, imagesFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import GalleryList from './GalleryList.vue'
import GalleryItem from './GalleryItem.vue'

/**
 * Responsive grid of `GalleryItem`s (2 / 3 / 4 columns). Re-emits `click` and
 * `delete` with the image. The default slot (`{ image }`) replaces each item.
 */
const meta = {
  title: 'Base/Gallery/GalleryList',
  component: GalleryList,
  args: {
    images: imagesFixture(8),
    // pages always pass a size: without it no variation is picked
    imageSize: 'medium',
    editable: false,
    ...emitsArgs('click', 'delete'),
  },
  argTypes: {
    imageSize: { control: 'select', options: ['small', 'medium', 'large', 'full', 'original'] },
  },
} satisfies Meta<typeof GalleryList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Editable: Story = {
  args: { editable: true },
}

export const FewImages: Story = {
  args: { images: imagesFixture(2) },
}

/** Mixed landscape / portrait pictures, cropped to fill the cells. */
export const MixedRatios: Story = {
  args: {
    images: [
      imageFixture(1),
      imageFixture(2, { width: 300, height: 400, natural_ratio: 3 / 4 }),
      imageFixture(3),
      imageFixture(4, { width: 300, height: 400, natural_ratio: 3 / 4 }),
    ],
  },
}

/** Custom item through the default slot (as `GalleryForm` does). */
export const CustomSlot: Story = {
  args: { images: imagesFixture(4) },
  render: (args) => ({
    components: { GalleryList, GalleryItem },
    setup: () => ({ args }),
    template: `
      <GalleryList v-bind="args" v-slot="{ image }">
        <figure style="margin: 0; display: flex; flex-direction: column; gap: 4px">
          <GalleryItem :image="image" size="small" :style-img="{ objectFit: 'cover' }" style="flex: 1; min-height: 0" />
          <figcaption style="font-size: 12px; text-align: center">{{ image.name }}</figcaption>
        </figure>
      </GalleryList>`,
  }),
}
