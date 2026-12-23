import type { ImageGalleryForm } from 'shared-projects-frontend/models'
import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import { expect, userEvent, waitFor } from 'storybook/test'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { AsyncDataRequestStatus } from 'nuxt/app'
import { emitsArgs } from '~~/.storybook/utils'
import GalleryForm from './GalleryForm.vue'
import { ref } from 'vue'

/** Deterministic local picture files (inline SVG, no network). */
async function pictureFiles(count: number): Promise<File[]> {
  const colors = ['#1d727c', '#ce5534', '#00dba7', '#5b7bd5', '#f6c344', '#4a4a4a']
  return Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const url = placeholderImage(`Photo ${i + 1}`, { color: colors[i % colors.length] })
      const blob = await (await fetch(url)).blob()
      return new File([blob], `photo-${i + 1}.svg`, { type: 'image/svg+xml' })
    })
  )
}

/** The modal is teleported to `<body>`: query the whole document. */
async function uploadPictures(canvasElement: HTMLElement, count: number) {
  const doc = canvasElement.ownerDocument
  const input = await waitFor(() => {
    const el = doc.querySelector<HTMLInputElement>('.modal-wrapper input[type="file"]')
    if (!el) throw new globalThis.Error('file input not rendered yet')
    return el
  })
  await userEvent.upload(input, await pictureFiles(count))
  await waitFor(() =>
    expect(doc.querySelectorAll('.gallery-image-editor .gallery-img-button')).toHaveLength(count)
  )
}

/**
 * Modal to add pictures to a gallery: pick files (multiple), preview and
 * remove them, then save. While `status` is set (upload in progress), each
 * preview shows its upload state and the picker / save button are hidden.
 */
const meta = {
  title: 'Base/Gallery/GalleryForm',
  component: GalleryForm,
  parameters: { layout: 'fullscreen' },
  args: {
    loading: false,
    ...emitsArgs('close', 'submit'),
  },
} satisfies Meta<typeof GalleryForm>

export default meta
type Story = StoryObj<typeof meta>

/** No picture yet: save disabled. */
export const Default: Story = {}

/** Four pictures picked (via a play function); each can be removed. */
export const WithPictures: Story = {
  play: async ({ canvasElement }) => {
    await uploadPictures(canvasElement, 4)
  },
}

const UPLOAD_STATES: AsyncDataRequestStatus[] = ['success', 'success', 'error', 'pending', 'idle']

/**
 * Upload in progress (via a play function): pictures are picked and saved,
 * then the story sets `status` like the gallery page does, one state per
 * picture (success, success, error, pending, idle → warning).
 */
export const Uploading: Story = {
  args: { loading: true },
  render: (args) => ({
    components: { GalleryForm },
    setup() {
      const status = ref<Map<string, AsyncDataRequestStatus> | null>(null)
      const loading = ref(false)
      const onSubmit = (form: ImageGalleryForm) => {
        ;(args as unknown as { onSubmit?: (f: ImageGalleryForm) => void }).onSubmit?.(form)
        loading.value = args.loading ?? false
        status.value = new Map(
          (form.files ?? []).map((file, i) => [file.url, UPLOAD_STATES[i % UPLOAD_STATES.length]])
        )
      }
      return { args, status, loading, onSubmit }
    },
    template: `
      <GalleryForm
        :loading="loading"
        :status="status"
        @close="args.onClose?.()"
        @submit="onSubmit"
      />`,
  }),
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument
    await uploadPictures(canvasElement, 5)
    await userEvent.click(doc.querySelector('.modal-wrapper [data-test="confirm-destroy"]')!)
    await waitFor(() => expect(doc.querySelectorAll('.gallery-uploading-status')).toHaveLength(5))
  },
}
