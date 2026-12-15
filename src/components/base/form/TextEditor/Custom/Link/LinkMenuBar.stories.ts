import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { nextTick, watch, type ShallowRef } from 'vue'
import { emitsArgs } from '~~/.storybook/utils'
import LinkMenuBar from './LinkMenuBar.vue'
import type { Editor } from '@tiptap/vue-3'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  onOpen?: () => void
}

const HTML = `<p>Read the <a href="https://example.org">project documentation</a> before contributing.</p>`

/** Puts the caret inside the first link once the editor and its menus are mounted. */
function selectFirstLink(editor: ShallowRef<Editor | undefined>) {
  watch(
    editor,
    (e) => {
      if (!e) return
      nextTick(() => {
        let pos = -1
        e.state.doc.descendants((node, nodePos) => {
          if (pos < 0 && node.isText && node.marks.some((m) => m.type.name === 'link'))
            pos = nodePos + 2
          return pos < 0
        })
        if (pos >= 0) e.chain().focus().setTextSelection(pos).run()
      })
    },
    { flush: 'post' }
  )
}

/**
 * Bubble menu shown when the caret is in a link: open, edit (emits `open`) or
 * remove it. The story places the caret in the link; click elsewhere to hide it.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Link/LinkMenuBar',
  component: LinkMenuBar,
  args: { ...emitsArgs('open') },
  render: (args) => ({
    components: { LinkMenuBar, TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor(HTML)
      selectFirstLink(editor)
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
        <TipTapEditorContent :editor="editor" />
        <LinkMenuBar v-bind="args" :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}
