import type { CollaborativeUser } from 'shared-projects-frontend/interfaces'
import { imageFixture } from '~~/.storybook/mocks/fixtures'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import UserPresenceCard from './UserPresenceCard.vue'

const user: CollaborativeUser = {
  pid: 42,
  name: 'Ada Lovelace',
  color: '#ce5534',
  profile_picture: imageFixture(42, { name: 'ada.png' }),
}

/**
 * User currently editing a collaborative document: picture and name,
 * underlined with the user's cursor color.
 */
const meta = {
  title: 'Base/Form/TextEditor/Utils/UserPresenceCard',
  component: UserPresenceCard,
  args: { user, size: 's', tint: 'inverse' },
  argTypes: {
    user: { control: 'object' },
  },
} satisfies Meta<typeof UserPresenceCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongName: Story = {
  args: { user: { ...user, name: 'Maria Salomea Skłodowska-Curie' } },
}
