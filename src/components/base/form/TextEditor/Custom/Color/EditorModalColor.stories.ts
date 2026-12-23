import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EditorModalColor from './EditorModalColor.vue'
import { emitsArgs } from '~~/.storybook/utils'
import type { Editor } from '@tiptap/vue-3'
import { ref, watch } from 'vue'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  onClose?: () => void
}

const HTML = `<p>Plain text, then <span style="color: #ce5534">colored text</span>.</p>`

/** Range of the first occurrence of `text` in the document. */
function rangeOf(editor: Editor, text: string) {
  let range = { from: 1, to: 1 }
  editor.state.doc.descendants((node, pos) => {
    const index = node.isText ? (node.text ?? '').indexOf(text) : -1
    if (index >= 0) range = { from: pos + index, to: pos + index + text.length }
    return index < 0
  })
  return range
}

/**
 * Story render: an editor with `HTML` where `text` is selected before the
 * modal opens (the modal reads the selection color on mount).
 */
const modalRender = (text: string) => (args: StoryArgs) => ({
  components: { EditorModalColor, TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(HTML)
    const ready = ref(false)
    watch(editor, (e) => {
      if (!e) return
      e.commands.setTextSelection(rangeOf(e, text))
      ready.value = true
    })
    return { args, editor, ready }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <EditorModalColor v-if="ready" v-bind="args" :editor="editor" />
    </TipTapEditorContainer>`,
})

/**
 * Modal to set the text color of the selection: preset swatches or a color
 * picker. On already colored text it shows a delete button.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Color/EditorModalColor',
  component: EditorModalColor,
  args: { ...emitsArgs('close') },
  parameters: { layout: 'fullscreen' },
  render: modalRender('Plain text'),
}

export default meta
type Story = StoryObj<StoryArgs>

/** Uncolored selection: add mode, black preselected. */
export const Default: Story = {}

/** Colored selection: edit mode, its color preselected, with a delete button. */
export const EditColor: Story = {
  render: modalRender('colored text'),
}
