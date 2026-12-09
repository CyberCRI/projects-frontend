<script setup lang="ts">
import HomeCardPreview from '~/components/home/Connected/HomeCardPreview.vue'
</script>

<template>
  <HomeCardPreview
    :title="$t('home.cards.summary')"
    :help="$t('home.cards.summary-help')"
    icon="SparklingFill"
    color="transparent"
  >
    <template #content>
      Adipisicing commodo sit laborum anim tempor nulla. Cupidatat exercitation ut reprehenderit
      cupidatat consequat occaecat Lorem eu non nisi enim voluptate. Quis labore aliquip proident
      adipisicing minim proident ex mollit do occaecat culpa. Irure labore nostrud anim eiusmod
      eiusmod consectetur labore. Amet ut fugiat labore incididunt officia qui qui eu exercitation
      ea excepteur.
    </template>
  </HomeCardPreview>
</template>
