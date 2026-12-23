import { placeholderImage } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { emitsArgs } from '~~/.storybook/utils'
import CardEditor from './CardEditor.vue'

const picture = placeholderImage('Member', { width: 160, height: 160 })

/** Wraps a card with edit / delete buttons on its top edge. */
const meta = {
  title: 'Base/CardEditor',
  component: CardEditor,
  args: { canEdit: true, canDelete: true, ...emitsArgs('edit', 'delete') },
  // the buttons overflow above the wrapped content
  decorators: [() => ({ template: '<div style="padding-top: 24px"><story /></div>' })],
  render: (args) => ({
    components: { CardEditor },
    setup: () => ({ args, picture }),
    template: `
      <CardEditor v-bind="args">
        <div style="width: 180px; padding: 16px; border: 1px solid #ccc; border-radius: 8px; text-align: center">
          <img :src="picture" alt="" style="width: 100%; border-radius: 50%" />
          <strong>Ada Lovelace</strong>
          <div>Project leader</div>
        </div>
      </CardEditor>`,
  }),
} satisfies Meta<typeof CardEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EditOnly: Story = {
  args: { canDelete: false },
}

export const DeleteOnly: Story = {
  args: { canEdit: false },
}

/** No permission: only the content is shown. */
export const ReadOnly: Story = {
  args: { canEdit: false, canDelete: false },
}
