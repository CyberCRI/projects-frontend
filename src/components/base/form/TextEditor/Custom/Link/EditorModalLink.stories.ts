import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import EditorModalLink from './EditorModalLink.vue'
import { emitsArgs } from '~~/.storybook/utils'
import type { Editor } from '@tiptap/vue-3'
import { ref, watch } from 'vue'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  onClose?: () => void
}

const HTML = `<p>Read the <a href="https://example.org/docs">project documentation</a> before contributing.</p>`

/**
 * Story render: an editor with `HTML`, `select` sets the selection before the
 * modal opens (the modal reads it on mount to pick add / edit mode).
 */
const modalRender = (select: (editor: Editor) => void) => (args: StoryArgs) => ({
  components: { EditorModalLink, TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(HTML)
    const ready = ref(false)
    watch(editor, (e) => {
      if (!e) return
      select(e)
      ready.value = true
    })
    return { args, editor, ready }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <EditorModalLink v-if="ready" v-bind="args" :editor="editor" />
    </TipTapEditorContainer>`,
})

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
 * Modal to add or edit a link in the editor. With no link at the selection it
 * asks for the text (prefilled with the selected text) and the URL; on a link
 * it edits the URL and offers to delete the link.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Link/EditorModalLink',
  component: EditorModalLink,
  args: { ...emitsArgs('close') },
  parameters: { layout: 'fullscreen' },
  render: modalRender((editor) => editor.commands.setTextSelection(1)),
}

export default meta
type Story = StoryObj<StoryArgs>

/** Caret outside any link, nothing selected: add mode with empty fields. */
export const Default: Story = {}

/** Some text is selected: add mode, the text field is prefilled. */
export const WithSelectedText: Story = {
  render: modalRender((editor) =>
    editor.commands.setTextSelection(rangeOf(editor, 'contributing'))
  ),
}

/** Caret in an existing link: edit mode, with a delete button. */
export const EditLink: Story = {
  render: modalRender((editor) =>
    editor.commands.setTextSelection(rangeOf(editor, 'documentation').from)
  ),
}
