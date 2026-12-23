import TipTapEditorContainer from './TipTapEditorContainer.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import TipTapEditorContent from './TipTapEditorContent.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  editorFrozen?: boolean
  isConnected?: boolean
  onBlur?: (event: FocusEvent) => void
}

/**
 * Editable area of the editor (TipTap `EditorContent`). `editorFrozen` greys
 * it out, as the collaborative editor does when the connection is lost.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/TipTapEditorContent',
  component: TipTapEditorContent,
  args: { editorFrozen: false, isConnected: false, ...emitsArgs('blur') },
  render: (args) => ({
    components: { TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor()
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" mode="none" :editor="editor">
        <TipTapEditorContent v-bind="args" :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const Frozen: Story = {
  args: { editorFrozen: true },
}
