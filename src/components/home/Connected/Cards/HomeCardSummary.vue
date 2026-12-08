<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
</script>

<template>
  <HomeCardPreview
    :title="$t('home.cards.summary')"
    :help="$t('home.cards.summary-help')"
    color="transparent"
  >
    <template #content>l</template>
  </HomeCardPreview>
</template>
