import type { ImageModel, ImageModelCreated } from 'shared-projects-frontend/models'
import { imageFixture, placeholderImage } from '~~/.storybook/mocks/fixtures'
import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EditorModalImage from './EditorModalImage.vue'
import { emitsArgs } from '~~/.storybook/utils'
import { fn } from 'storybook/test'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  saveImageCallback: (image: File) => Promise<ImageModelCreated>
  onClose?: () => void
  onImage?: (image: ImageModel) => void
}

/** What the API returns once the image is uploaded (a placeholder, no network). */
const uploadedImage: ImageModelCreated = {
  ...imageFixture(7, { width: 800, height: 400 }),
  static_url: placeholderImage('Uploaded', { width: 800, height: 400 }),
}

/**
 * Modal to upload an image and insert it in the editor. `saveImageCallback`
 * uploads the file (here a spy resolving with a placeholder image).
 * Pick any image file to try it.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Image/EditorModalImage',
  component: EditorModalImage,
  args: {
    saveImageCallback: fn(async () => uploadedImage),
    ...emitsArgs('close', 'image'),
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    components: { EditorModalImage, TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor('<p>Team picture:</p>')
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
        <TipTapEditorContent :editor="editor" />
        <EditorModalImage v-bind="args" :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

/** The upload fails: the modal stays open and an error is pushed to the toaster store. */
export const UploadFails: Story = {
  args: {
    saveImageCallback: fn(async () => {
      throw new Error('Upload failed')
    }),
  },
}
