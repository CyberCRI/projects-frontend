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
          <h3 class="skeletons-text text-ellipsis" :title="title">{{ title }}</h3>
          <ContentCropped v-if="shortContent" class="skeletons-text" :title="shortContent">
            {{ shortContent }}
          </ContentCropped>
          <ContentCropped class="skeletons-text" :title="sanitizeContent">
            {{ sanitizeContent }}
          </ContentCropped>
        </div>
        <slot name="tags">
          <div v-if="tags?.length" class="card-tags">
            <!-- @vue-expect-error tagList is not typed -->
            <TagsList :tags="tags" :to="toTags" />
          </div>
        </slot>
        <DateTime v-if="date" :date="date" class="card-date" />
      </div>
    </NuxtLink>
    <div v-if="extra" class="card-extra">
      <slot name="action">
        <slot name="extra" />
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import ContentCropped from '~/components/base/ContentCropped.vue'

import type { ImageModel, TranslatedTag } from 'shared-projects-frontend/models'
import TagsList from '~/components/tags/TagsList.vue'
import DateTime from '~/components/base/DateTime.vue'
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

const tags = computed(() => (props.tags ?? []).slice(0, 3))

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
    grid-template-columns: 1fr auto;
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
  grid-template-rows: 1fr auto auto;
  gap: 0.2rem;

  .card-texts {
    overflow: hidden;
  }
}

.card-date {
  text-align: start;
}

.card-extra {
  display: grid;
  grid-template-rows: 1fr auto;
  place-items: baseline end;

  .icon {
    width: variables.pxtorem(30px);
  }
}
</style>
