import { longText, shortText } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import BaseModal from './BaseModal.vue'

/**
 * Low-level modal shell (teleported to `<body>`): header title, scrollable content,
 * optional footer and "topping". Prefer `DialogModal` / `ConfirmModal` in features.
 *
 * Closing plays the fade-out, then emits `close` after 500ms (the story does not unmount it:
 * remount the story to see it again).
 */
const meta = {
  title: 'Base/Modal/BaseModal',
  component: BaseModal,
  args: { ...emitsArgs('close', 'submit', 'content-scroll') },
  parameters: {
    layout: 'fullscreen',
    // the modal is teleported to <body>: isolate each story in its own iframe on the Docs page
    docs: { story: { inline: false, height: '600px' } },
  },
  render: (args) => ({
    components: { BaseModal },
    setup: () => ({ args, shortText }),
    template: `
      <BaseModal v-bind="args">
        <template #header-title>Edit project</template>
        <template #content><p>{{ shortText }}</p></template>
      </BaseModal>`,
  }),
} satisfies Meta<typeof BaseModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: { isSmall: true },
}

export const CustomSize: Story = {
  args: { width: '400px', height: '300px' },
}

/** No close button: the modal must be dismissed by its own content. */
export const NotClosable: Story = {
  args: { canClose: false },
}

export const WithFooter: Story = {
  render: (args) => ({
    components: { BaseModal },
    setup: () => ({ args, shortText }),
    template: `
      <BaseModal v-bind="args">
        <template #header-title>Edit project</template>
        <template #content><p>{{ shortText }}</p></template>
        <template #footer><button type="button">Save</button></template>
      </BaseModal>`,
  }),
}

/** The `topping` slot overlaps the top edge of the modal (e.g. an avatar). */
export const WithTopping: Story = {
  render: (args) => ({
    components: { BaseModal },
    setup: () => ({ args, shortText }),
    template: `
      <BaseModal v-bind="args">
        <template #topping>
          <div style="width: 64px; height: 64px; border-radius: 50%; background: #1d727c"></div>
        </template>
        <template #header-title>Ada Lovelace</template>
        <template #content><p>{{ shortText }}</p></template>
      </BaseModal>`,
  }),
}

/** Long content scrolls inside the modal (emits `content-scroll`). */
export const LongContent: Story = {
  render: (args) => ({
    components: { BaseModal },
    setup: () => ({ args, longText }),
    template: `
      <BaseModal v-bind="args">
        <template #header-title>Terms of use</template>
        <template #content><p v-for="i in 8" :key="i">{{ longText }}</p></template>
      </BaseModal>`,
  }),
}

/** Full screen: covers the page below the navbar. */
export const FullScreen: Story = {
  args: { fullScreen: true },
}
