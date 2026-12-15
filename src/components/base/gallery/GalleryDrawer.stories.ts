import { storyPagination } from '~~/.storybook/mocks/pagination'
import { imagesFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { AsyncDataRequestStatus } from 'nuxt/app'
import { emitsArgs } from '~~/.storybook/utils'
import GalleryDrawer from './GalleryDrawer.vue'
import { onMounted, ref } from 'vue'

// story args: `images`, `selected` and `pagination` are built in render()
type StoryArgs = {
  imageCount: number
  selectedIndex: number
  status: AsyncDataRequestStatus
  onClose?: () => void
}

/**
 * Full-screen picture viewer with previous / next buttons and an "n / total"
 * counter. The drawer picks the selected picture when `isOpened` turns true,
 * so the story opens it right after mounting; once closed, a button reopens it.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Gallery/GalleryDrawer',
  component: GalleryDrawer,
  parameters: { layout: 'fullscreen' },
  args: { imageCount: 6, selectedIndex: 0, status: 'success', ...emitsArgs('close') },
  argTypes: {
    imageCount: {
      control: { type: 'number', min: 1, max: 20 },
      description: 'story only: number of pictures',
    },
    selectedIndex: {
      control: { type: 'number', min: 0 },
      description: 'story only: index of the picture opened first',
    },
    status: { control: 'select', options: ['idle', 'pending', 'success', 'error'] },
  },
  render: (args) => ({
    components: { GalleryDrawer },
    setup() {
      // plain (non-reactive) objects: the drawer finds `selected` by identity
      const images = imagesFixture(args.imageCount)
      const selected = images[Math.min(args.selectedIndex, images.length - 1)]
      // a single page holding every picture
      const pagination = storyPagination({ total: 1, limit: images.length })
      const isOpened = ref(false)
      onMounted(() => (isOpened.value = true))
      const onClose = () => {
        args.onClose?.()
        isOpened.value = false
      }
      return { args, images, selected, pagination, isOpened, onClose }
    },
    template: `
      <div style="padding: 1rem">
        <button type="button" @click="isOpened = true">Open gallery</button>
        <GalleryDrawer
          :is-opened="isOpened"
          :images="images"
          :selected="selected"
          :pagination="pagination"
          :status="args.status"
          @close="onClose"
        />
      </div>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

/** First picture: only the "next" button is shown. */
export const Default: Story = {}

export const MiddlePicture: Story = {
  args: { selectedIndex: 2 },
}

/** Last picture: only the "previous" button is shown. */
export const LastPicture: Story = {
  args: { selectedIndex: 5 },
}

export const SinglePicture: Story = {
  args: { imageCount: 1 },
}

export const Loading: Story = {
  args: { status: 'pending' },
}

export const LoadingError: Story = {
  args: { status: 'error' },
}
