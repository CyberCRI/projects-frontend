<script setup lang="ts">
import { usePermissionProject } from '~/composables/usePermissions/useProjectPermissions'
import HomeFeaturedCard from '~/components/home/Connected/Cards/HomeFeaturedCard.vue'
import HomeContentCards from '~/components/home/Connected/Cards/HomeContentCards.vue'
import HomeSearchCard from '~/components/home/Connected/Cards/HomeSearchCard.vue'
import UserSettingsDrawer from '~/components/people/UserSettingsDrawer.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import useOrganizationsStore from '@/stores/useOrganizations'
import useUsersStore from '@/stores/useUsers'
const organizationsStore = useOrganizationsStore()
const usersStore = useUsersStore()

const { canCreateProject } = usePermissionProject(null)

const showOnbordingTodos = computed(() => {
  if (!organizationsStore.current?.onboarding_enabled) {
    return false
  }
  const status = usersStore.userFromApi?.onboarding_status || {}
  return (
    status.show_progress &&
    (status.complete_profile ||
      status.explore_projects ||
      (status.create_project && canCreateProject.value) ||
      status.take_tour)
  )
})

const { stateModals, openModals, closeModals } = useModals({
  organise: false,
})
</script>

<template>
  <div>
    <!-- oboarding todos -->
    <OnboardingTodoBlock v-if="showOnbordingTodos" />

    <div class="home-container">
      <!-- header -->
      <div class="home-header">
        <HomeFeaturedCard />
        <HomeSearchCard />
      </div>

      <!-- buttons -->
      <div class="home-buttons">
        <LpiButton
          :label="$t('home.create-project')"
          secondary
          btn-icon="Plus"
          class="white-bg"
          data-test="create-project"
          :to="{ name: 'createProject' }"
        />
        <div class="home-buttons">
          <LpiButton
            :label="$t('home.update-profile')"
            btn-icon="Pen"
            label-hover
            class="white-bg"
            data-test="update-profile"
            :to="{
              name: 'ProfileEditUser',
              params: {
                userIdOrSlug: usersStore.slugOrId,
              },
            }"
          />

          <LpiButton
            :label="$t('home.organise-block')"
            btn-icon="Cog"
            class="white-bg borderless"
            label-hover
            data-test="empty-dashboard-create-project"
            @click="openModals('organise')"
          />
        </div>
      </div>

      <HomeContentCards />
    </div>

    <UserSettingsDrawer :is-opened="stateModals.organise" @close="closeModals('organise')" />
  </div>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.home-container {
  display: grid;
  grid-template-rows: 175px 48px auto 1fr;
  gap: 0.5rem;
}

.home-buttons {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  align-items: center;
}

.home-header {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 1rem;
}

@media screen and (max-width: variables.$min-desktop) {
  .home-container {
    display: flex;
    flex-direction: column;
  }

  .home-buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }

  .home-header {
    display: flex;
    flex-direction: column;
  }
}
</style>
