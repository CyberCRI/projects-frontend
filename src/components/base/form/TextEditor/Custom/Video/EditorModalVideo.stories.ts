import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EditorModalVideo from './EditorModalVideo.vue'
import { emitsArgs } from '~~/.storybook/utils'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  onClose?: () => void
}

/**
 * Modal to embed a YouTube or Vimeo video in the editor. The URL is validated
 * and previewed as you type (a valid URL loads the real player).
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Video/EditorModalVideo',
  component: EditorModalVideo,
  args: { ...emitsArgs('close') },
  parameters: { layout: 'fullscreen' },
  render: (args) => ({
    components: { EditorModalVideo, TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor('<p>Watch our presentation:</p>')
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
        <TipTapEditorContent :editor="editor" />
        <EditorModalVideo v-bind="args" :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}
