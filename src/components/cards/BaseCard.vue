<template>
  <div class="card-preview" :class="{ extra }">
    <NuxtLink class="card-link" :to="to" :title="title">
      <slot name="image">
        <CroppedApiImage
          :alt="`${title} image`"
          :picture-data="image"
          picture-size="small"
          class="skeletons-background"
          :default-picture="defaultPicture"
        />
      </slot>

      <div class="card-info">
        <div class="card-texts">
          <h3 class="skeletons-text text-ellipsis">{{ title }}</h3>
          <pre v-if="shortContent" class="skeletons-text text-ellipsis">{{ shortContent }}</pre>
          <pre class="skeletons-text text-ellipsis">{{ sanitizeContent }}</pre>
        </div>
        <div class="card-tags">
          <!-- @vue-expect-error tagList is not typed -->
          <TagsList :tags="tags" :to="toTags" />
        </div>
      </div>
    </NuxtLink>
    <div v-if="extra" class="card-extra">
      <slot name="action">
        <slot name="extra" />
        <time v-if="date" class="card-date skeletons-text" :datetime="date.toString()">
          {{ dateShow }}
        </time>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ImageModel, TranslatedTag } from 'shared-projects-frontend/models'
import TagsList from '~/components/tags/TagsList.vue'
import type { RouteLocationRaw } from 'vue-router'
import { html2Text } from '~/functs/tiptap'

const props = withDefaults(
  defineProps<{
    title: string
    shortContent?: string
    content: string
    image?: ImageModel
    defaultPicture?: string
    to: RouteLocationRaw
    toTags?: RouteLocationRaw
    tags?: TranslatedTag[]
    extra?: boolean
    date?: Date | string
  }>(),
  {
    shortContent: null,
    extra: true,
    tags: () => [],
    image: null,
    defaultPicture: null,
    date: null,
    toTags: () => ({
      name: 'GlobalSearch',
    }),
  }
)

const { locale } = useNuxtI18n()
const tags = computed(() => (props.tags ?? []).slice(0, 3))
const dateShow = computed(() => new Date(props.date).toLocaleDateString(locale.value))

const sanitizeContent = computed(() => html2Text(props.content))
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.card-preview {
  display: grid;
  grid-template-columns: 1fr;
  column-gap: 1rem;
  position: relative;
  z-index: 2;

  &.extra {
    grid-template-columns: 1fr 87px;
  }
}

.card-link {
  display: grid;
  grid-template-columns: 87px 1fr;
  column-gap: 1rem;
  transition: transform 0.2s;

  &:hover {
    transform: scale(102%);
  }
}

.cropped-image {
  border-radius: 10px;
  height: 87px;
}

.card-info {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 0.2rem;

  .card-texts {
    overflow: hidden;
  }
}

.card-extra {
  display: grid;
  grid-template-rows: 1fr auto;
  place-items: baseline end;

  .card-date {
    align-self: flex-end;
  }

  .icon {
    width: variables.pxtorem(30px);
  }
}
</style>
