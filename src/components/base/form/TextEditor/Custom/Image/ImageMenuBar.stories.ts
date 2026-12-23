import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { nextTick, watch, type ShallowRef } from 'vue'
import ImageMenuBar from './ImageMenuBar.vue'
import type { Editor } from '@tiptap/vue-3'

// no args: `editor` is created in render() with useStoryEditor()
type StoryArgs = Record<string, never>

const imageHtml = (size: string) =>
  `<p>Team picture:</p><p><img class="custom-image-${size}" src="${placeholderImage('Team', { width: 800, height: 400 })}" alt="Team"></p><p>Taken during the kick-off.</p>`

/** Selects the first image once the editor and its menus are mounted. */
function selectFirstImage(editor: ShallowRef<Editor | undefined>) {
  watch(
    editor,
    (e) => {
      if (!e) return
      nextTick(() => {
        let pos = -1
        e.state.doc.descendants((node, nodePos) => {
          if (pos < 0 && node.type.name === 'image') pos = nodePos
          return pos < 0
        })
        if (pos >= 0) e.chain().focus().setNodeSelection(pos).run()
      })
    },
    { flush: 'post' }
  )
}

/** Story render: an editor with an image of the given size, selected. */
const editorRender = (size: string) => () => ({
  components: { ImageMenuBar, TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(imageHtml(size))
    selectFirstImage(editor)
    return { editor }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <ImageMenuBar :editor="editor" />
    </TipTapEditorContainer>`,
})

/**
 * Bubble menu shown when an image is selected: resize it (small to original)
 * or delete it. The story selects the image.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Image/ImageMenuBar',
  component: ImageMenuBar,
  render: editorRender('medium'),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const SmallImage: Story = {
  render: editorRender('small'),
}

export const FullWidthImage: Story = {
  render: editorRender('full'),
}
