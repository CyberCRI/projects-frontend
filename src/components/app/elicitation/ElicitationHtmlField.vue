<template>
  <div class="elicitation-field">
    <div class="field-widget field-html-widget">
      <span class="field-label">
        {{ fieldProperty.title }}
        <span v-if="isRequired" class="is-required-mark">&nbsp;*</span>
      </span>
      <TipTapEditor v-model="html" class="field-editor" mode="medium" />
      <!-- the value is read from the form data by ElicitationForm -->
      <input type="hidden" :name="fieldName" :value="html" />
    </div>
    <p class="field-notice">{{ fieldProperty.description }}</p>
  </div>
</template>
<script setup lang="ts">
import TipTapEditor from '~/components/base/form/TextEditor/TipTapEditor.vue'
import type { StringField } from './elicitation-types'

const props = withDefaults(
  defineProps<{
    fieldProperty: StringField
    fieldName: string
    isRequired?: boolean
  }>(),
  { isRequired: false }
)

const html = ref(props.fieldProperty.default ?? '')
</script>
<style lang="scss" scoped>
@use '~/design/scss/variables';
@use './elicitation-field';

.field-html-widget {
  flex-direction: column;
  gap: 0.4rem;
}

.field-editor {
  min-height: variables.pxtorem(200px);
}
</style>
