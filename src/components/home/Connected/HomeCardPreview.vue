<script setup lang="ts">
import HomeCard from '~/components/home/Connected/HomeCard.vue'
import LpiButton from '~/components/base/button/LpiButton.vue'
import ToolTip from '~/components/base/ToolTip.vue'
import type { RouteLocationRaw } from 'vue-router'
import Title from '~/components/base/Title.vue'

withDefaults(
  defineProps<{
    to: RouteLocationRaw
    mode?: 'summary' | 'list'
    title: string
    help?: string
  }>(),
  {
    mode: 'summary',
    help: null,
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
        <Title :title="title" />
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

      <div>
        <slot />
      </div>

      <div class="card-footer">
        <LpiButton secondary :to="to" btn-icon="ArrowRight" :label="$t('common.see-all')" />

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
          btn-icon="StarLine"
          :label="$t('common.back-list')"
          @click="$emit('list')"
        />
      </div>
    </div>
  </HomeCard>
</template>

<style lang="scss" scoped>
.card-content {
  display: grid;
  grid-template-rows: 1fr 8fr 1fr;
  padding: 0.5rem;
}

.card-title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 0.5rem;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
