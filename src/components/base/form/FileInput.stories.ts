import { emitsArgs, vModelRender } from '~~/.storybook/utils'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import FileInput from './FileInput.vue'

/** Upload button wrapping a hidden `<input type="file">`; lists selected file names. */
const meta = {
  title: 'Base/Form/FileInput',
  component: FileInput,
  render: vModelRender(FileInput),
  args: {
    label: 'Upload a file',
    modelValue: null,
    ...emitsArgs('update:modelValue'),
  },
  argTypes: {
    modelValue: { control: false },
  },
} satisfies Meta<typeof FileInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Multiple: Story = {
  args: { label: 'Upload files', multiple: true },
}

export const PdfOnly: Story = {
  args: { label: 'Upload a PDF', fileTypes: 'application/pdf' },
}

export const WithSelectedFiles: Story = {
  args: {
    modelValue: [new File(['a'], 'report.pdf'), new File(['b'], 'budget.xlsx')],
  },
}

export const WithError: Story = {
  args: { errorMessage: 'The file is too big (max. 5 MB).' },
}
