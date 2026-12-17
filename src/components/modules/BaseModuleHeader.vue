<script setup lang="ts">
import ListFilter from '~/components/base/ListFilter.vue'
import type { IconImageChoice } from '~/functs/IconImage'

withDefaults(
  defineProps<{
    editable?: boolean
    addLabel?: string
    pagination?: Pagination
    btnIcon?: IconImageChoice
    showSearch?: boolean
  }>(),
  {
    editable: true,
    addLabel: null,
    pagination: null,
    btnIcon: 'Plus',
    showSearch: false,
  }
)

defineEmits<{
  add: []
}>()
</script>

<template>
  <ListFilter :show-search="showSearch" :pagination="pagination">
    <slot>
      <div />
    </slot>
    <LpiButton
      v-if="editable"
      class="skeletons-background"
      :btn-icon="btnIcon"
      :label="addLabel ?? $t('common.add')"
      @click="$emit('add')"
    />
  </ListFilter>
</template>
