<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import IconImage from '~/components/base/media/IconImage.vue'
import type { IconImageChoice } from '~/functs/IconImage'
import ToolTip from '~/components/base/ToolTip.vue'
import type { RouteLocationRaw } from 'vue-router'
import Title from '~/components/base/Title.vue'

withDefaults(
  defineProps<{
    seeMore?: RouteLocationRaw
    icon?: IconImageChoice
    title: string
    help?: string
  }>(),
  {
    icon: null,
    help: null,
    showMode: true,
    seeMore: null,
  }
)

const attrs = useAttrs()

defineEmits<{
  summary: []
  list: []
}>()
</script>

<template>
  <HomeCard v-bind="attrs">
    <div class="card-content">
      <div class="card-title">
        <IconImage v-if="icon" class="icon" :name="icon" />
        <Title :title="title" class="title" />
        <ToolTip
          v-if="help"
          :hover="true"
          :interactive="true"
          :secondary="true"
          :is-text-content="true"
          placement="top"
        >
          <template #custom-content>
            {{ help }}
          </template>
          <IconImage class="icon" name="Information" />
        </ToolTip>
      </div>

      <slot name="content">
        <div class="list-preview hide-scrollbar">
          <slot />
        </div>
      </slot>

      <div v-if="seeMore" class="card-footer">
        <LpiButton secondary :to="seeMore" btn-icon="ArrowRight" :label="$t('common.see-all')" />
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.card-content {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 0.25rem;
  height: 100%;
}

.card-title {
  display: flex;
  justify-content: flex-start;
  align-items: baseline;
  gap: 0.5rem;

  .title {
    color: var(--primary);
    display: inline-block;
    margin-bottom: 0 !important;
  }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list-preview {
  height: 302px;
  overflow: scroll;
  overflow-x: hidden;
  padding: 0.3rem;
}

:deep(.icon) {
  fill: var(--primary);
}
</style>
