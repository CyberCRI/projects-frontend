<script setup lang="ts">
import { similarsToPerc } from '~/functs/similars'

const props = defineProps<{
  similarity: number
}>()

const similarityPerc = computed(() => similarsToPerc(props.similarity).toFixed(0))
</script>

<template>
  <ToolTip
    :hover="true"
    :interactive="true"
    :secondary="true"
    :is-text-content="true"
    placement="top"
  >
    <template #custom-content>
      {{ $t('common.similarity-info', { similarityPerc }) }}
    </template>
    <BadgeItem class="similarity">
      {{ $t('common.similarity-label', { similarityPerc }) }}
    </BadgeItem>
  </ToolTip>
</template>

<style lang="scss" scoped>
.similarity {
  color: var(--primary);
  fill: var(--primary);
  opacity: 0.8;
}
</style>
