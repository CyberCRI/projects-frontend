import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import ImageInput from './ImageInput.vue'

/**
 * Image upload button (hidden `<input type="file">`). Emits `upload-image`
 * (or `upload-images` when `multiple`); files above `maxSizeMb` show an error.
 */
const meta = {
  title: 'Base/Form/ImageInput',
  component: ImageInput,
  args: {
    ...emitsArgs('upload-image', 'upload-images'),
  },
} satisfies Meta<typeof ImageInput>

export default meta
type Story = StoryObj<typeof meta>

/** No label: translated "Add a picture". */
export const Default: Story = {}

/** With an existing image: translated "Change picture". */
export const ExistingImage: Story = {
  args: { existingImage: 'image.png' },
}

export const CustomLabel: Story = {
  args: { label: 'Header image', required: true },
}

export const AsLink: Story = {
  args: { isLink: true },
}

export const Multiple: Story = {
  args: { multiple: true, label: 'Add pictures' },
}

/** Try uploading any image: it will be rejected (max 0.01 MB). */
export const TinyMaxSize: Story = {
  args: { maxSizeMb: 0.01 },
}

export const WithErrors: Story = {
  args: { errors: errorsFixture('An image is required.') },
}
