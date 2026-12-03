<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import { DEFAULT_PATATOID } from '~/composables/usePatatoids'
import useOrganizationsStore from '~/stores/useOrganizations'

const organizationsStore = useOrganizationsStore()
</script>

<template>
  <HomeCard :background-color="organizationsStore.current.background_color" color="transparent">
    <div class="organization-card">
      <CroppedApiImage
        :alt="`${organizationsStore.current.$t.dashboard_title} image`"
        :picture-data="organizationsStore.current.banner_image"
        picture-size="small"
        class="skeletons-background cropped-image"
        :default-picture="DEFAULT_PATATOID"
      />
      <div class="organizations-info">
        <div class="organizations-texts">
          <h3 class="skeletons-text text-ellipsis">
            {{ organizationsStore.current.$t.dashboard_title }}
          </h3>
          <pre class="skeletons-text text-ellipsis">{{
            organizationsStore.current.$t.dashboard_subtitle
          }}</pre>
        </div>
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.organization-card {
  display: grid;
  grid-template-columns: 130px 1fr;
  column-gap: 1rem;
  height: 100%;
  align-content: center;
  padding: 0 1rem;
}

.organizations-info {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 0.2rem;

  .organizations-texts {
    overflow: hidden;
    font-size: 1.3rem;
  }
}

.cropped-image {
  border-radius: 10px;
  height: 130px;
}
</style>
