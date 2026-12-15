import TipTapEditorContent from '../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import { fn } from 'storybook/test'
import MenuBar from './MenuBar.vue'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  mode?: 'none' | 'simple' | 'medium' | 'full'
  saveIconVisible?: boolean
  disableSave?: boolean
  disableImage?: boolean
  openLinkModal: () => void
  openColorModal: () => void
  openVideoModal: () => void
  openImageModal: () => void
  onSaved?: () => void
}

const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/MenuBar',
  component: MenuBar,
  args: {
    mode: 'simple',
    saveIconVisible: true,
    disableSave: false,
    disableImage: false,
    openLinkModal: fn(),
    openColorModal: fn(),
    openVideoModal: fn(),
    openImageModal: fn(),
    ...emitsArgs('saved'),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['none', 'simple', 'medium', 'full'] },
  },
  render: (args) => ({
    components: { MenuBar, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor()
      return { args, editor }
    },
    template: `
      <div v-if="editor" class="story-editor">
        <MenuBar v-bind="args" :editor="editor" />
        <TipTapEditorContent :editor="editor" />
      </div>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Simple: Story = {}

export const Medium: Story = {
  args: { mode: 'medium' },
}

export const Full: Story = {
  args: { mode: 'full' },
}

export const SaveDisabled: Story = {
  args: { mode: 'full', disableSave: true },
}
