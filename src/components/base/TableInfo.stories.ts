import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TableInfo from './TableInfo.vue'

/** Two-column table: a badge label and its description. */
const meta = {
  title: 'Base/TableInfo',
  component: TableInfo,
  args: {
    options: [
      {
        label: 'Public',
        description: 'Visible to everyone, including anonymous visitors.',
        value: 'public',
      },
      {
        label: 'Organization',
        description: 'Visible to the members of the organization only.',
        value: 'org',
      },
      {
        label: 'Private',
        description: 'Visible to the project members only.',
        value: 'private',
      },
    ],
  },
} satisfies Meta<typeof TableInfo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SingleRow: Story = {
  args: {
    options: [{ label: 'Admin', description: 'Can edit the group and manage its members.' }],
  },
}

export const Empty: Story = {
  args: { options: [] },
}
