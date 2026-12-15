import { ICON_NAMES, emitsArgs, iconArgType } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import IconImage from './IconImage.vue'
import { computed, ref } from 'vue'

const meta = {
  title: 'Base/Media/IconImage',
  component: IconImage,
  args: {
    name: 'Heart',
    ...emitsArgs('click'),
  },
  argTypes: {
    name: iconArgType(),
  },
} satisfies Meta<typeof IconImage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Icons inherit `fill` from `color` and their size from the parent. */
export const Colored: Story = {
  render: (args) => ({
    components: { IconImage },
    setup: () => ({ args }),
    template: `
      <div style="display: flex; gap: 1rem; align-items: center">
        <IconImage v-bind="args" style="width: 16px; fill: var(--primary-dark)" />
        <IconImage v-bind="args" style="width: 24px; fill: var(--salmon)" />
        <IconImage v-bind="args" style="width: 48px; fill: var(--gray-darker)" />
      </div>`,
  }),
}

/** Every available icon, filterable by name. */
export const Gallery: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { IconImage },
    setup() {
      const filter = ref('')
      const names = computed(() =>
        ICON_NAMES.filter((n) => n.toLowerCase().includes(filter.value.toLowerCase()))
      )
      return { filter, names }
    },
    template: `
      <div>
        <input v-model="filter" placeholder="Filter icons…" style="margin-bottom: 1rem; padding: .5rem; width: 16rem" />
        <p style="margin-bottom: 1rem">{{ names.length }} icons</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 1rem">
          <figure v-for="name in names" :key="name" style="display: flex; flex-direction: column; align-items: center; gap: .5rem; text-align: center">
            <IconImage :name="name" style="width: 28px; height: 28px; fill: currentColor" />
            <figcaption style="font-size: 11px; word-break: break-all">{{ name }}</figcaption>
          </figure>
        </div>
      </div>`,
  }),
}
