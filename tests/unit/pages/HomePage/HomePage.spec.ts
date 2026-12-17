import { lpiShallowMountSuspended } from '~~/tests/helpers/LpiMount'
import { beforeEach, describe, expect, it } from 'vitest'
import HomePage from '~/pages/HomePage/HomePage.vue'
import { flushPromises } from '@vue/test-utils'

import { ProjectCategoryOutputFactory } from '~~/tests/factories/project-category.factory'

import type { OrganizationOutput } from 'shared-projects-frontend/models'
import HomePageConnected from '~/pages/HomePage/HomePageConnected.vue'
import useProjectCategoriesStore from '~/stores/useProjectCategories'
import HomePageAnnymous from '~/pages/HomePage/HomePageAnnymous.vue'
import { UserFactory } from '~~/tests/factories/user.factory'
import useOrganizationsStore from '~/stores/useOrganizations'
import { registerEndpoint } from '@nuxt/test-utils/runtime'
import useUsersStore from '~/stores/useUsers'
import pinia from '~/stores'

function connectedStore(usersStore) {
  const user = UserFactory.generate({ id: 123 })
  registerEndpoint(`user/${user.id}/`, () => user)
  usersStore.userFromApi = usersStore.userFromToken = user
}

const router = [{ name: 'Home', path: '/', component: HomePage }]

describe('NewHomePage', () => {
  let usersStore
  beforeEach(() => {
    usersStore = useUsersStore(pinia)
    usersStore.userFromApi = usersStore.userFromToken = null
    const organizationsStore = useOrganizationsStore(pinia)
    organizationsStore._current = { id: 'TEST', code: 'TEST' } as unknown as OrganizationOutput
    const projectCategories = useProjectCategoriesStore(pinia)
    projectCategories._all = ProjectCategoryOutputFactory.generateMany(2)
  })

  it('should render NewHomePage', async () => {
    const wrapper = await lpiShallowMountSuspended(HomePage, { router })

    expect(wrapper.exists()).toBeTruthy()
  })

  it('should contain site header as non connected user', async () => {
    const wrapper = await lpiShallowMountSuspended(HomePage, {
      router,
    })
    // org header should be visible
    expect(wrapper.findComponent(HomePageAnnymous).exists()).toBe(true)
    expect(wrapper.findComponent(HomePageConnected).exists()).toBe(false)
  })

  it('should contain user header as a connected user', async () => {
    connectedStore(usersStore)
    const wrapper = await lpiShallowMountSuspended(HomePage, { router })
    // TODO mock loadEvent and loadInstructions
    await flushPromises() // wait for data to be "loaded"
    // org header should not be visible
    expect(wrapper.find('home-header-anonymous-stub').exists()).toBe(false)
    // user header should be visible
    expect(wrapper.findComponent(HomePageConnected).exists()).toBe(true)
  })
})
