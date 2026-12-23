import { longText, shortText } from '~~/.storybook/mocks/fixtures'
import LpiButton from '~/components/base/button/LpiButton.vue'
import IconImage from '~/components/base/media/IconImage.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { useArgs } from 'storybook/preview-api'
import { emitsArgs } from '~~/.storybook/utils'
import BaseDrawer from './BaseDrawer.vue'

/**
 * Side drawer. Closing (background, close button, cancel) sets `isOpened` to
 * false: toggle the control to reopen it. Add `small` / `medium` / `full` /
 * `transparent` as a class on the component to change its width / style.
 */
const meta = {
  title: 'Base/BaseDrawer',
  component: BaseDrawer,
  args: {
    isOpened: true,
    title: 'Edit project',
    ...emitsArgs('close', 'confirm', 'unselect'),
  },
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { BaseDrawer, IconImage, LpiButton },
      setup: () => ({ args, shortText, onClose: () => updateArgs({ isOpened: false }) }),
      template: `
        <BaseDrawer v-bind="args" @close="onClose">
          <p>{{ shortText }}</p>
        </BaseDrawer>`,
    }
  },
} satisfies Meta<typeof BaseDrawer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomConfirmLabel: Story = {
  args: { confirmActionName: 'Save' },
}

export const ConfirmDisabled: Story = {
  args: { confirmActionDisabled: true },
}

/** Saving: buttons disabled, loader icon, content dimmed. */
export const Asyncing: Story = {
  args: { asyncing: true },
}

export const NoFooter: Story = {
  args: { noFooter: true },
}

/** `small` class, header slots and a custom footer. */
export const SmallWithSlots: Story = {
  args: { title: 'Filters' },
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { BaseDrawer, IconImage, LpiButton },
      setup: () => ({ args, shortText, onClose: () => updateArgs({ isOpened: false }) }),
      template: `
        <BaseDrawer v-bind="args" class="small" @close="onClose">
          <template #header_prefix><IconImage name="Filter" style="width: 24px; margin-right: 8px" /></template>
          <template #header_clear><LpiButton label="Clear" secondary style="margin-left: 16px" /></template>
          <p>{{ shortText }}</p>
          <template #footer><LpiButton label="Apply filters" @click="args.onConfirm" /></template>
        </BaseDrawer>`,
    }
  },
}

/** Scroll the content: the header gets a shadow. */
export const LongContent: Story = {
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { BaseDrawer, IconImage, LpiButton },
      setup: () => ({ args, longText, onClose: () => updateArgs({ isOpened: false }) }),
      template: `
        <BaseDrawer v-bind="args" @close="onClose">
          <p v-for="i in 12" :key="i">{{ longText }}</p>
        </BaseDrawer>`,
    }
  },
}
