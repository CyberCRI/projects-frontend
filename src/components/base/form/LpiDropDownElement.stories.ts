import LpiDropDownElementButton from './LpiDropDownElementButton.vue'
import { dropDownOptionsFixture } from '~~/.storybook/mocks/fixtures'
import LpiDropDownElement from './LpiDropDownElement.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** One (recursive) item of LpiDropDown: renders the option through its slot, then its children. */
const meta = {
  title: 'Base/Form/LpiDropDownElement',
  component: LpiDropDownElement,
  args: {
    option: dropDownOptionsFixture[2],
    selected: false,
  },
  render: (args) => ({
    components: { LpiDropDownElement, LpiDropDownElementButton },
    setup: () => ({ args }),
    template: `
      <ul>
        <LpiDropDownElement v-bind="args">
          <template #default="{ option, selected }">
            <LpiDropDownElementButton :option="option" :selected="selected" />
          </template>
        </LpiDropDownElement>
      </ul>`,
  }),
} satisfies Meta<typeof LpiDropDownElement>

export default meta
type Story = StoryObj<typeof meta>

export const WithChildren: Story = {}

export const Leaf: Story = {
  args: { option: dropDownOptionsFixture[0] },
}

export const Selected: Story = {
  args: { option: dropDownOptionsFixture[0], selected: true },
}
