import {
  allCategoriesFixture,
  projectTagsFixture,
  skillTagsFixture,
} from '~~/.storybook/mocks/search'
import useContextualFilters, {
  ALL_FILTERS_MODE,
} from '~/components/search/Filters/useContextualFilters'
import type { AllSearchSections } from '~/components/search/Filters/useSectionFilters'
import type { ProjectCategoryModel, TagModel } from 'shared-projects-frontend/models'
import { withOrganization, withProjectCategories } from '~~/.storybook/mocks/stores'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'
import { useArgs } from 'storybook/preview-api'
import { emitsArgs } from '~~/.storybook/utils'
import FiltersDrawer from './FiltersDrawer.vue'
import { ref } from 'vue'

type Selection = {
  categories: ProjectCategoryModel[]
  languages: string[]
  sdgs: number[]
  tags: TagModel[]
  skills: TagModel[]
}

const emptySelection: Selection = { categories: [], languages: [], sdgs: [], tags: [], skills: [] }

// story args: `filters` is built in render() by useContextualFilters (as SearchFilters does)
type StoryArgs = {
  isOpened: boolean
  mode: string
  section: AllSearchSections
  preselection: Selection
  onClose?: () => void
  onConfirm?: (selection: Selection) => void
}

const MODES = ['tags', 'sdgs', 'languages', 'skills', 'categories', ALL_FILTERS_MODE]

/**
 * Drawer editing the search filters (opened by SearchFilters). `mode` is the filter
 * being edited, or `all-filters` for the summary of every filter available in `section`.
 * Closing or confirming sets `isOpened` to false: toggle the control to reopen it.
 */
const meta: Meta<StoryArgs> = {
  title: 'Search/Filters/FiltersDrawer',
  component: FiltersDrawer,
  parameters: { layout: 'fullscreen' },
  decorators: [
    withProjectCategories(),
    withOrganization({
      default_projects_tags: projectTagsFixture.slice(0, 5),
      default_skills_tags: skillTagsFixture.slice(0, 6),
    }),
  ],
  args: {
    isOpened: true,
    mode: 'tags',
    section: 'all',
    preselection: { ...emptySelection, tags: projectTagsFixture.slice(0, 2) },
    ...emitsArgs('close', 'confirm'),
  },
  argTypes: {
    mode: { control: 'select', options: MODES },
    section: {
      control: 'select',
      options: ['all', 'project', 'people_group', 'user'],
      description: 'story only: search section (which filters are available)',
    },
  },
  render: (args) => {
    const [, updateArgs] = useArgs()
    return {
      components: { FiltersDrawer },
      setup() {
        const { contextualFilters } = useContextualFilters({
          selectedSection: ref(args.section),
          selectedFilters: ref(args.preselection),
          filterBlackList: ref([]),
          openDrawer: () => {},
          clearSelectedFilters: () => {},
          showSectionFilter: ref(false),
        })
        const close = () => {
          args.onClose?.()
          updateArgs({ isOpened: false })
        }
        const confirm = (selection: Selection) => {
          args.onConfirm?.(selection)
          updateArgs({ isOpened: false })
        }
        return { args, contextualFilters, close, confirm }
      },
      template: `
        <FiltersDrawer
          :is-opened="args.isOpened"
          :mode="args.mode"
          :filters="contextualFilters"
          :preselection="args.preselection"
          @close="close"
          @confirm="confirm"
        />`,
    }
  },
}

export default meta
type Story = StoryObj<StoryArgs>

/** Tags editor, two tags already selected. */
export const Default: Story = {}

/** SDGs editor (`small` drawer). */
export const Sdgs: Story = {
  args: { mode: 'sdgs', preselection: { ...emptySelection, sdgs: [3, 13] } },
}

export const Languages: Story = {
  args: {
    mode: 'languages',
    section: 'project',
    preselection: { ...emptySelection, languages: ['fr'] },
  },
}

export const Skills: Story = {
  args: {
    mode: 'skills',
    section: 'user',
    preselection: { ...emptySelection, skills: skillTagsFixture.slice(0, 2) },
  },
}

export const Categories: Story = {
  args: {
    mode: 'categories',
    section: 'project',
    preselection: { ...emptySelection, categories: [allCategoriesFixture[1]] },
  },
}

/** Summary of every filter of the projects section. */
export const AllFilters: Story = {
  args: {
    mode: ALL_FILTERS_MODE,
    section: 'project',
    preselection: {
      categories: [allCategoriesFixture[1]],
      languages: ['en'],
      sdgs: [13],
      tags: projectTagsFixture.slice(0, 2),
      skills: [],
    },
  },
}
