import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import CodeBlock from './CodeBlock.vue'

const JS = `function greet(name) {
    const message = \`Hello \${name}!\`
    console.log(message)
    return message
}`

const PYTHON = `def greet(name: str) -> str:
    message = f"Hello {name}!"
    print(message)
    return message`

/** Code highlighted with highlight.js (used by the editor code block and TipTap output). */
const meta = {
  title: 'Base/Form/CodeBlock',
  component: CodeBlock,
  args: {
    language: 'javascript',
    content: JS,
  },
  argTypes: {
    language: {
      control: 'select',
      options: ['javascript', 'typescript', 'python', 'html', 'css', 'json'],
    },
    theme: { control: 'inline-radio', options: ['dark', 'light'] },
    tab: { control: 'inline-radio', options: [2, 4] },
  },
} satisfies Meta<typeof CodeBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Dark: Story = {}

export const Light: Story = {
  args: { theme: 'light' },
}

export const Python: Story = {
  args: { language: 'python', content: PYTHON },
}

export const TwoSpacesTab: Story = {
  args: { tab: 2 },
}
