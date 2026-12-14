import { imageFixture, placeholderImage } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import ImageEditor from './ImageEditor.vue'

const meta = {
  title: 'Base/Form/ImageEditor',
  component: ImageEditor,
  render: vModelRender(ImageEditor, 'picture'),
  args: {
    defaultPicture: placeholderImage('Default'),
    pictureAlt: 'Project header',
    ...emitsArgs('update:picture', 'update:imageSizes'),
  },
} satisfies Meta<typeof ImageEditor>

export default meta
type Story = StoryObj<typeof meta>

/** No picture yet: the default picture is shown. */
export const DefaultPicture: Story = {}

export const WithPicture: Story = {
  args: { picture: imageFixture(3) },
}

export const RoundPicture: Story = {
  args: { picture: imageFixture(2), roundPicture: true },
}

export const SeveralDefaultPictures: Story = {
  args: {
    defaultPicture: [
      placeholderImage('Default 1'),
      placeholderImage('Default 2', { color: '#ce5534' }),
      placeholderImage('Default 3', { color: '#4a4a4a' }),
    ],
  },
}

export const Disabled: Story = {
  args: { picture: imageFixture(4), disabled: true },
}
