import { selectOptionsFixture } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import type { ConcreteComponent } from 'vue'
import LpiSelect from './LpiSelect.vue'

// LpiSelect is a generic component (`generic="ModelType"`): its props can't be
// inferred by `Meta<typeof LpiSelect>`, so story args are typed explicitly.
type Option = { label?: string; value: string | number }
type StoryArgs = {
  options: Option[]
  placeholder?: string
  maxHeight?: string
  modelValue?: string | number | null
}

const meta: Meta<StoryArgs> = {
  title: 'Base/Form/LpiSelect',
  component: LpiSelect as unknown as ConcreteComponent<StoryArgs>,
  render: vModelRender(LpiSelect),
  args: {
    options: selectOptionsFixture,
    modelValue: null,
    ...emitsArgs('update:modelValue', 'blur'),
  },
  argTypes: {
    modelValue: { control: 'select', options: [null, ...selectOptionsFixture.map((o) => o.value)] },
  },
  // leave room for the opened list
  decorators: [() => ({ template: '<div style="min-height: 220px"><story /></div>' })],
}

export default meta
type Story = StoryObj<StoryArgs>

/** No value: the translated default placeholder is shown. */
export const Default: Story = {}

export const CustomPlaceholder: Story = {
  args: { placeholder: 'Choose a language' },
}

export const Selected: Story = {
  args: { modelValue: 'fr' },
}

export const Opened: Story = {
  play: async ({ canvasElement }) => {
    ;(canvasElement.querySelector('.menu-header') as HTMLElement).click()
  },
}

/** Long lists scroll inside `maxHeight`. */
export const MaxHeight: Story = {
  args: {
    maxHeight: '120px',
    options: Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `Option ${i + 1}` })),
  },
  play: Opened.play,
}

/** The `content` slot customizes the selected value display. */
export const CustomContent: Story = {
  args: { modelValue: 'en' },
  render: (args) => ({
    components: { LpiSelect },
    setup: () => ({ args }),
    template: `
      <LpiSelect v-bind="args">
        <template #content="{ label, value }">🌐 {{ label }} ({{ value }})</template>
      </LpiSelect>`,
  }),
}
