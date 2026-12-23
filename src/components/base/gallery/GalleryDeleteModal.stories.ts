import { imageFixture } from '~~/.storybook/mocks/fixtures'
import GalleryDeleteModal from './GalleryDeleteModal.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

/** Confirmation modal before deleting a gallery picture (shows the picture). */
const meta = {
  title: 'Base/Gallery/GalleryDeleteModal',
  component: GalleryDeleteModal,
  parameters: { layout: 'fullscreen' },
  args: {
    image: imageFixture(1),
    loading: false,
    ...emitsArgs('close', 'submit'),
  },
} satisfies Meta<typeof GalleryDeleteModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Deletion in progress: buttons disabled, spinner on the confirm button. */
export const Loading: Story = {
  args: { loading: true },
}
