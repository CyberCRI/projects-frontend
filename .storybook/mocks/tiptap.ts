/**
 * Real (non collaborative) TipTap editor for stories of editor sub-components
 * (MenuBar, *MenuBar, EditorModal*, LpiBubbleMenu, TipTapEditorContent...).
 *
 * Uses the app's extension list, so menus behave exactly like in the app.
 * Must be called inside a component setup (story render), the editor is
 * destroyed when the story unmounts.
 *
 * @example
 *   render: (args) => ({
 *     components: { MenuBar, TipTapEditorContent },
 *     setup() {
 *       const editor = useStoryEditor('<p>Hello</p>')
 *       return { args, editor }
 *     },
 *     template: `<div v-if="editor"><MenuBar :editor="editor" v-bind="args" />
 *                <TipTapEditorContent :editor="editor" /></div>`,
 *   })
 */
import { Editor, type EditorOptions } from '@tiptap/vue-3'
import { onBeforeUnmount, onMounted, shallowRef, type ShallowRef } from 'vue'
import { getExtensions } from '~/composables/tiptap/extensions/all'
import { richHtmlFixture } from './fixtures'

export function useStoryEditor(
  content: string = richHtmlFixture,
  options: Partial<EditorOptions> = {}
): ShallowRef<Editor | undefined> {
  const editor = shallowRef<Editor>()

  onMounted(() => {
    editor.value = new Editor({
      content,
      extensions: getExtensions(),
      parseOptions: { preserveWhitespace: 'full' },
      ...options,
    })
  })

  onBeforeUnmount(() => {
    editor.value?.destroy()
    editor.value = undefined
  })

  return editor
}
