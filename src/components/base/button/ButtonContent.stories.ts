import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { iconArgType } from '~~/.storybook/utils'
import ButtonContent from './ButtonContent.vue'

/**
 * Inner content (icon + label) shared by LpiButton and LinkButton.
 * Rendered inside a plain `<button>` here; it carries no style of its own.
 */
const meta = {
  title: 'Base/Button/ButtonContent',
  component: ButtonContent,
  args: { label: 'Save' },
  argTypes: {
    btnIcon: iconArgType(['LoaderSimple']),
  },
  render: (args) => ({
    components: { ButtonContent },
    setup: () => ({ args }),
    template: '<button type="button"><ButtonContent v-bind="args" /></button>',
  }),
} satisfies Meta<typeof ButtonContent>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcon: Story = {
  args: { btnIcon: 'Check' },
}

export const IconOnly: Story = {
  args: { label: '', btnIcon: 'Check' },
}

export const Loading: Story = {
  args: { btnIcon: 'LoaderSimple' },
}

export const NoTextTransform: Story = {
  args: { label: 'Keep MiXeD case', noTextTransform: true },
}
