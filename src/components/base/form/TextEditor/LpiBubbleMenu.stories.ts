import ContexttualToolMenu from './Custom/ContexttualToolMenu.vue'
import TipTapEditorContainer from './TipTapEditorContainer.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import TipTapEditorContent from './TipTapEditorContent.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { nextTick, watch, type ShallowRef } from 'vue'
import LpiBubbleMenu from './LpiBubbleMenu.vue'
import MenuItem from './Custom/MenuItem.vue'
import type { Editor } from '@tiptap/vue-3'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  pluginKey: string
  updateDelay?: number
  shouldShow?: (props: { editor: Editor }) => boolean
}

const HTML = `<h2>Ocean clean-up</h2><p>Select some words of this paragraph to show the bubble menu.</p>`

/** Selects `text` (or puts the caret before it) once the editor and the bubble menu are mounted. */
function selectText(editor: ShallowRef<Editor | undefined>, text: string, caret: boolean) {
  watch(
    editor,
    (e) => {
      if (!e) return
      nextTick(() => {
        e.state.doc.descendants((node, pos) => {
          const index = node.isText ? (node.text ?? '').indexOf(text) : -1
          if (index >= 0)
            e.chain()
              .focus()
              .setTextSelection({ from: pos + index, to: pos + index + (caret ? 0 : text.length) })
              .run()
          return index < 0
        })
      })
    },
    { flush: 'post' }
  )
}

/** Story render: the bubble menu holds bold / italic / underline buttons. */
const bubbleRender =
  (text: string, caret = false) =>
  (args: StoryArgs) => ({
    components: {
      LpiBubbleMenu,
      ContexttualToolMenu,
      MenuItem,
      TipTapEditorContainer,
      TipTapEditorContent,
    },
    setup() {
      const editor = useStoryEditor(HTML)
      selectText(editor, text, caret)
      return { args, editor }
    },
    template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <LpiBubbleMenu v-bind="args" :editor="editor">
        <ContexttualToolMenu>
          <MenuItem icon="bold" title="Bold" :action="() => editor.chain().focus().toggleBold().run()" :is-active="() => editor.isActive('bold')" />
          <MenuItem icon="italic" title="Italic" :action="() => editor.chain().focus().toggleItalic().run()" :is-active="() => editor.isActive('italic')" />
          <MenuItem icon="Underline" title="Underline" :action="() => editor.chain().focus().toggleUnderline().run()" :is-active="() => editor.isActive('underline')" />
        </ContexttualToolMenu>
      </LpiBubbleMenu>
    </TipTapEditorContainer>`,
  })

/**
 * Floating menu attached to the editor selection (base of the link, image,
 * video and table menus). Unlike TipTap's BubbleMenu it is updated on
 * selection change, so `shouldShow` can also match a plain caret.
 * Props are read once, when the menu is mounted.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/LpiBubbleMenu',
  component: LpiBubbleMenu,
  args: { pluginKey: 'StoryBubbleMenu', updateDelay: 250 },
  render: bubbleRender('some words'),
}

export default meta
type Story = StoryObj<StoryArgs>

/** Default `shouldShow`: shown when some text is selected (the story selects "some words"). */
export const Default: Story = {}

/** Custom `shouldShow`: shown whenever the caret is in the heading, even with nothing selected. */
export const CustomShouldShow: Story = {
  args: { shouldShow: ({ editor }) => editor.isActive('heading') },
  render: bubbleRender('clean-up', true),
}
