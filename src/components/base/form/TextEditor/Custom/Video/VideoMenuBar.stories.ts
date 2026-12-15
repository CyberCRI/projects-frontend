import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { nextTick, watch, type ShallowRef } from 'vue'
import VideoMenuBar from './VideoMenuBar.vue'
import type { Editor } from '@tiptap/vue-3'

// no args: `editor` is created in render() with useStoryEditor()
type StoryArgs = Record<string, never>

// The URL is not a YouTube / Vimeo one on purpose: the editor then renders an
// empty iframe (`src=""`), so the story does not load any external player.
const videoHtml = (size: string) =>
  `<p>Watch our presentation:</p><div class="custom-video-wrapper custom-video-wrapper-${size}"><iframe class="custom-video" src="https://example.org/presentation"></iframe></div><p>Thanks for watching.</p>`

/** Selects the first video once the editor and its menus are mounted. */
function selectFirstVideo(editor: ShallowRef<Editor | undefined>) {
  watch(
    editor,
    (e) => {
      if (!e) return
      nextTick(() => {
        let pos = -1
        e.state.doc.descendants((node, nodePos) => {
          if (pos < 0 && node.type.name === 'external-video') pos = nodePos
          return pos < 0
        })
        if (pos >= 0) e.chain().focus().setNodeSelection(pos).run()
      })
    },
    { flush: 'post' }
  )
}

/** Story render: an editor with a video of the given size, selected. */
const editorRender = (size: string) => () => ({
  components: { VideoMenuBar, TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(videoHtml(size))
    selectFirstVideo(editor)
    return { editor }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
      <VideoMenuBar :editor="editor" />
    </TipTapEditorContainer>`,
})

/**
 * Bubble menu shown when an embedded video is selected: resize it or delete
 * it. The story selects a (blank) video.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Video/VideoMenuBar',
  component: VideoMenuBar,
  render: editorRender('medium'),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const FullWidthVideo: Story = {
  render: editorRender('full'),
}
