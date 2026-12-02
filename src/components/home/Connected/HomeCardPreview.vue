<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import ToolTip from '~/components/base/ToolTip.vue'
import type { RouteLocationRaw } from 'vue-router'
import Title from '~/components/base/Title.vue'

withDefaults(
  defineProps<{
    seeMore: RouteLocationRaw
    mode?: 'summary' | 'list'
    title: string
    help?: string
    showMode?: boolean
  }>(),
  {
    mode: 'summary',
    help: null,
    showMode: true,
  }
)

defineEmits<{
  summary: []
  list: []
}>()
</script>

<template>
  <HomeCard>
    <div class="card-content">
      <div class="card-title">
        <Title :title="title" class="title" />
        <ToolTip
          v-if="help"
          :hover="true"
          :interactive="true"
          :secondary="true"
          :is-text-content="false"
        >
          <template #custom-content>
            {{ help }}
          </template>
        </ToolTip>
      </div>

      <div class="list-preview">
        <slot />
      </div>

      <div class="card-footer">
        <LpiButton secondary :to="seeMore" btn-icon="ArrowRight" :label="$t('common.see-all')" />

        <template v-if="showMode">
          <LpiButton
            v-if="mode === 'summary'"
            secondary
            btn-icon="StarLine"
            :label="$t('common.read-digest')"
            @click="$emit('summary')"
          />
          <LpiButton
            v-else
            secondary
            btn-icon="ChatBubble"
            :label="$t('common.back-list')"
            @click="$emit('list')"
          />
        </template>
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.card-content {
  display: grid;
  grid-template-rows: 1fr 8fr 1fr;
  padding: 0 1rem;
  gap: 1rem;
  height: 100%;
}

.card-title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 0.5rem;

  .title {
    color: var(--primary);
  }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
