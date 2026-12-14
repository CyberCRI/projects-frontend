import type { GroupOption } from '~/components/base/button/GroupButton.vue'
import { groupOptionsFixture } from '~~/.storybook/mocks/fixtures'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import GroupButtonField from './GroupButtonField.vue'
import type { ConcreteComponent } from 'vue'

/** Labelled form row around a GroupButton. */
// generic component (`generic="TValue"`): args are typed explicitly
type StoryArgs = {
  label: string
  notice?: string
  options: GroupOption[]
  hasIcon?: boolean
  modelValue?: string | number | boolean
}

const meta: Meta<StoryArgs> = {
  title: 'Base/Form/GroupButtonField',
  component: GroupButtonField as unknown as ConcreteComponent<StoryArgs>,
  render: vModelRender(GroupButtonField),
  args: {
    label: 'Default search tab',
    options: groupOptionsFixture,
    modelValue: groupOptionsFixture[0].value,
    ...emitsArgs('update:modelValue'),
  },
}

export default meta
type Story = StoryObj<StoryArgs>

export const Default: Story = {}

export const WithNotice: Story = {
  args: { notice: 'Tab displayed first when opening the search page.' },
}

export const YesNo: Story = {
  args: {
    label: 'Allow comments',
    options: [
      { value: true, label: 'Yes' },
      { value: false, label: 'No' },
    ],
    modelValue: true,
  },
}

/** `label-left`, `actions-left` and `actions-right` slots. */
export const WithSlots: Story = {
  render: (args) => ({
    components: { GroupButtonField },
    setup: () => ({ args }),
    template: `
      <GroupButtonField v-bind="args">
        <template #label-left><span style="margin-right: 1rem">🔎</span></template>
        <template #actions-left><small style="margin-right: .5rem">left</small></template>
        <template #actions-right><small style="margin-left: .5rem">right</small></template>
      </GroupButtonField>`,
  }),
}
