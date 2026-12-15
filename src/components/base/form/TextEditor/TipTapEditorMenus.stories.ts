import type { ImageModel, ImageModelCreated } from 'shared-projects-frontend/models'
import { imageFixture, placeholderImage } from '~~/.storybook/mocks/fixtures'
import TipTapEditorContainer from './TipTapEditorContainer.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import TipTapEditorContent from './TipTapEditorContent.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TipTapEditorMenus from './TipTapEditorMenus.vue'
import { emitsArgs } from '~~/.storybook/utils'
import { fn } from 'storybook/test'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  showMenu: boolean
  mode: 'none' | 'simple' | 'medium' | 'full'
  disableSave?: boolean
  saveIconVisible?: boolean
  saveImageCallback?: (image: File) => Promise<ImageModelCreated>
  onImage?: (image: ImageModel) => void
  onSaved?: () => void
}

/** What the API returns once an image is uploaded (a placeholder, no network). */
const uploadedImage: ImageModelCreated = {
  ...imageFixture(7, { width: 800, height: 400 }),
  static_url: placeholderImage('Uploaded', { width: 800, height: 400 }),
}

/**
 * Every menu of the editor: the toolbar (MenuBar), the link / table / image /
 * video bubble menus and the modals they open. Image upload is only offered
 * when `saveImageCallback` is set.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/TipTapEditorMenus',
  component: TipTapEditorMenus,
  args: {
    showMenu: true,
    mode: 'full',
    saveIconVisible: false,
    disableSave: false,
    saveImageCallback: fn(async () => uploadedImage),
    ...emitsArgs('image', 'saved'),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['none', 'simple', 'medium', 'full'] },
  },
  render: (args) => ({
    components: { TipTapEditorMenus, TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor()
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" :mode="args.mode" :editor="editor">
        <TipTapEditorMenus v-bind="args" :editor="editor" />
        <TipTapEditorContent :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const Simple: Story = {
  args: { mode: 'simple' },
}

export const Medium: Story = {
  args: { mode: 'medium' },
}

/** No `saveImageCallback`: the image button is disabled. */
export const WithoutImageUpload: Story = {
  args: { saveImageCallback: undefined },
}

export const WithSaveButton: Story = {
  args: { saveIconVisible: true },
}
