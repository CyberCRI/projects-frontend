import TipTapEditorContainer from '../../TipTapEditorContainer.vue'
import TipTapEditorContent from '../../TipTapEditorContent.vue'
import LpiCodeBlockNodeView from './LpiCodeBlockNodeView.vue'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

// no args: the node view is rendered by the editor for each code block
type StoryArgs = Record<string, never>

const JS = `function greet(name) {
  const message = \`Hello \${name}!\`
  console.log(message)
  return message
}`

const PYTHON = `def greet(name: str) -> str:
    message = f"Hello {name}!"
    print(message)
    return message`

const escapeHtml = (code: string) =>
  code.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** Editor HTML for a code block, as saved by the editor. */
const codeBlockHtml = (code: string, language: string, theme: 'dark' | 'light', tab: 2 | 4) =>
  `<p>Example:</p><pre class="lpi-code-block theme-${theme} tab-${tab} language-${language}"><code class="language-${language}">${escapeHtml(code)}</code></pre>`

/** Story render: a real editor whose code block is rendered by LpiCodeBlockNodeView. */
const editorRender = (html: string) => () => ({
  components: { TipTapEditorContainer, TipTapEditorContent },
  setup() {
    const editor = useStoryEditor(html)
    return { editor }
  },
  template: `
    <TipTapEditorContainer v-if="editor" mode="full" :editor="editor">
      <TipTapEditorContent :editor="editor" />
    </TipTapEditorContainer>`,
})

/**
 * Editor node view of code blocks: language, theme and tab size options above
 * the highlighted code. It takes TipTap `nodeViewProps`, so it is shown inside
 * a real editor (the app's `LpiCodeBlock` extension renders it).
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/Custom/Code/LpiCodeBlockNodeView',
  component: LpiCodeBlockNodeView,
  render: editorRender(codeBlockHtml(JS, 'javascript', 'dark', 2)),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const LightTheme: Story = {
  render: editorRender(codeBlockHtml(PYTHON, 'python', 'light', 4)),
}

/** New code block: default language (plaintext), theme and tab size. */
export const Empty: Story = {
  render: editorRender('<p>Example:</p><pre class="lpi-code-block"><code></code></pre>'),
}
