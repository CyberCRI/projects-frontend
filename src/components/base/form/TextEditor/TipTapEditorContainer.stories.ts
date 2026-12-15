import TipTapEditorContainer from './TipTapEditorContainer.vue'
import { errorsFixture } from '~~/.storybook/mocks/fixtures'
import { useStoryEditor } from '~~/.storybook/mocks/tiptap'
import TipTapEditorContent from './TipTapEditorContent.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { ErrorObject } from '@vuelidate/core'

// story args: `editor` is created in render() with useStoryEditor()
type StoryArgs = {
  mode: string
  errors?: ErrorObject[]
}

/**
 * Frame of the editor (border, mode and locale classes) with the validation
 * errors below it. Clicking its empty area focuses the end of the editor.
 */
const meta: Meta<StoryArgs> = {
  title: 'Base/Form/TextEditor/TipTapEditorContainer',
  component: TipTapEditorContainer,
  args: { mode: 'simple' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['none', 'simple', 'medium', 'full'] },
  },
  render: (args) => ({
    components: { TipTapEditorContainer, TipTapEditorContent },
    setup() {
      const editor = useStoryEditor()
      return { args, editor }
    },
    template: `
      <TipTapEditorContainer v-if="editor" v-bind="args" :editor="editor">
        <TipTapEditorContent :editor="editor" />
      </TipTapEditorContainer>`,
  }),
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const WithErrors: Story = {
  args: { errors: errorsFixture('The description is required.') },
}
