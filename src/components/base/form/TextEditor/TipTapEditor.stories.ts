import {
  errorsFixture,
  imageFixture,
  placeholderImage,
  richHtmlFixture,
} from '~~/.storybook/mocks/fixtures'
import type { ImageModelCreated } from 'shared-projects-frontend/models'
import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import TipTapEditor from './TipTapEditor.vue'
import { fn } from 'storybook/test'

/** What the API returns once an image is uploaded (a placeholder, no network). */
const uploadedImage: ImageModelCreated = {
  ...imageFixture(7, { width: 800, height: 400 }),
  static_url: placeholderImage('Uploaded', { width: 800, height: 400 }),
}

/**
 * Rich text editor (non collaborative): toolbar, bubble menus and content.
 * `mode` sets the available tools; images can be added only in `full` mode
 * with a `saveImageCallback`. `modelValue` is read once, on mount.
 */
const meta = {
  title: 'Base/Form/TextEditor/TipTapEditor',
  component: TipTapEditor,
  render: vModelRender(TipTapEditor),
  args: {
    modelValue: richHtmlFixture,
    mode: 'simple',
    ...emitsArgs('update:modelValue', 'saved', 'image', 'blur'),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['none', 'simple', 'medium', 'full'] },
  },
} satisfies Meta<typeof TipTapEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
  args: { modelValue: '' },
}

export const Medium: Story = {
  args: { mode: 'medium' },
}

/** Every tool, image upload included (the upload is a spy resolving with a placeholder). */
export const Full: Story = {
  args: { mode: 'full', saveImageCallback: fn(async () => uploadedImage) },
}

/** No toolbar. */
export const NoMenu: Story = {
  args: { mode: 'none' },
}

export const WithSaveButton: Story = {
  args: { mode: 'full', saveIconVisible: true },
}

export const WithErrors: Story = {
  args: { modelValue: '', errors: errorsFixture('The description is required.') },
}
