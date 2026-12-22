<script setup lang="ts">
import type { IconImageChoice } from '~/functs/IconImage'

const visibility = defineModel<boolean>()
</script>

<template>
  <GroupButton
    v-model="visibility"
    :options="[
      {
        label: $t('tab.form.show_tab.show'),
        iconName: 'Eye' satisfies IconImageChoice as IconImageChoice,
        value: true,
      },
      {
        label: $t('tab.form.show_tab.hide'),
        iconName: 'EyeSlash' satisfies IconImageChoice as IconImageChoice,
        value: false,
      },
    ]"
    :has-icon="true"
  />
</template>
