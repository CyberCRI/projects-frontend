<script setup lang="ts">
import HomePublicationsCard from '~/components/home/Connected/Cards/HomePublicationsCard.vue'
import HomeAnnouncementCard from '~/components/home/Connected/Cards/HomeAnnouncementCard.vue'
import HomeProjectsCard from '~/components/home/Connected/Cards/HomeProjectsCard.vue'
import HomeCardSummary from '~/components/home/Connected/Cards/HomeCardSummary.vue'
import HomeGroupsCard from '~/components/home/Connected/Cards/HomeGroupsCard.vue'
import HomeEventsCard from '~/components/home/Connected/Cards/HomeEventsCard.vue'
import HomeUsersCard from '~/components/home/Connected/Cards/HomeUsersCard.vue'
import HomeNewsCard from '~/components/home/Connected/Cards/HomeNewsCard.vue'
import NothingHere from '~/components/base/NothingHere.vue'
import useUsersStore from '~/stores/useUsers'
import { omit } from 'es-toolkit'

const userStore = useUsersStore()
const chatBotStore = useChatBot()

const empty = computed(
  () => Object.values(omit(userStore.settings, ['id'])).filter((v) => v).length === 0
)

const summaryEnabled = computed(() => {
  return true
  return chatBotStore.chatBotEnabled && userStore.settings.summary
})
</script>

<template>
  <HomeCardSummary v-if="summaryEnabled" />

  <div class="home-contents">
    <HomeUsersCard v-if="userStore.settings.profiles" :limit="10" />
    <HomeProjectsCard v-if="userStore.settings.projects" :limit="10" />
    <HomeEventsCard v-if="userStore.settings.events" :limit="10" />
    <HomeNewsCard v-if="userStore.settings.news" :limit="10" />
    <HomeAnnouncementCard v-if="userStore.settings.announcements" :limit="10" />
    <HomeGroupsCard v-if="userStore.settings.groups" :limit="10" />
    <HomePublicationsCard v-if="userStore.settings.publications" :limit="10" />
  </div>
  <NothingHere v-if="empty" />
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.home-contents {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;

  @media screen and (max-width: variables.$min-desktop) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media screen and (max-width: variables.$min-tablet) {
    grid-template-columns: 1fr;
  }
}

.att {
  height: 150px;
}
</style>
