import { imageFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import GalleryItem from './GalleryItem.vue'

/**
 * One gallery picture as a button (emits `click` with the image). When
 * `editable`, a delete button emits `delete`. It fills its parent: the
 * stories wrap it in a 240×180 box.
 */
const meta = {
  title: 'Base/Gallery/GalleryItem',
  component: GalleryItem,
  args: {
    image: imageFixture(1),
    size: 'medium',
    editable: false,
    ...emitsArgs('click', 'delete'),
  },
  argTypes: {
    size: { control: 'select', options: ['small', 'medium', 'large', 'full', 'original'] },
  },
  render: (args) => ({
    components: { GalleryItem },
    setup: () => ({ args }),
    template: `
      <div style="width: 240px; height: 180px; padding: 8px">
        <GalleryItem v-bind="args" />
      </div>`,
  }),
} satisfies Meta<typeof GalleryItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Delete button in the top-right corner; the picture itself is not clickable. */
export const Editable: Story = {
  args: { editable: true },
}

/** Portrait picture, contained (default `object-fit`) in a landscape box. */
export const Portrait: Story = {
  args: { image: imageFixture(2, { width: 300, height: 400, natural_ratio: 3 / 4 }) },
}

/** `styleImg` is applied to the `<img>`: here the picture covers the box. */
export const Cover: Story = {
  args: { styleImg: { objectFit: 'cover' } },
}
