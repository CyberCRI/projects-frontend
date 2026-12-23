import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { nextTick, watch, type ShallowRef } from 'vue'
import TableMenuBar from './TableMenuBar.vue'
import type { Editor } from '@tiptap/vue-3'

// no args: `editor` is created in render() with useStoryEditor()
type StoryArgs = Record<string, never>

const TABLE = `
<p>Project budget:</p>
<table>
  <tr><th><p>Item</p></th><th><p>Cost</p></th><th><p>Status</p></th></tr>
  <tr><td><p>Sensors</p></td><td><p>1 200 €</p></td><td><p>Ordered</p></td></tr>
  <tr><td><p>Boat rental</p></td><td><p>3 000 €</p></td><td><p>Pending</p></td></tr>
</table>`.trim()

/** Puts the caret in the first cell of the table once the editor and its menus are mounted. */
function selectFirstCell(editor: ShallowRef<Editor | undefined>) {
  watch(
    editor,
    (e) => {
      if (!e) return
      nextTick(() => {
        let pos = -1
        e.state.doc.descendants((node, nodePos) => {
          if (pos < 0 && ['tableCell', 'tableHeader'].includes(node.type.name)) pos = nodePos + 2
          return pos < 0
        })
        if (pos >= 0) e.chain().focus().setTextSelection(pos).run()
      })
    },
    { flush: 'post' }
  )
}

/** Story render: an editor with the given content and the table menu. */
const editorRender = (html: string) => () => ({
  components: { TableMenuBar, TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(html)
    selectFirstCell(editor)
    return { editor }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <TableMenuBar :editor="editor" />
    </TipTapEditorContainer>`,
})

/**
 * Bubble menu shown when the caret is in a table: add / remove rows and
 * columns, merge / split cells, toggle the header row, delete the table.
 * The story places the caret in the first cell.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Table/TableMenuBar',
  component: TableMenuBar,
  render: editorRender(TABLE),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

/** Table without header row. */
export const WithoutHeader: Story = {
  render: editorRender(
    `<table>
      <tr><td><p>Monday</p></td><td><p>Kick-off meeting</p></td></tr>
      <tr><td><p>Tuesday</p></td><td><p>Field trip</p></td></tr>
    </table>`
  ),
}
