<template>
  <div :class="{ 'big-input': bigInput, disabled: disabled }" class="input-ctn">
    <slot name="label">
      <div class="field-header">
        <dv v-if="label || $slots.inLabel" class="label-form">
          <label v-if="label" v-bind="attrsLabel" class="skeletons-text">
            {{ formatedLabel }}
          </label>
          <slot name="in-label" />
        </dv>
        <span v-if="help || $slots.help" class="description skeletons-text">
          <slot name="help">
            {{ help }}
          </slot>
        </span>
      </div>
    </slot>

    <slot />

    <small v-if="bottomText" class="skeletons-text">{{ bottomText }}</small>
    <FieldErrors :errors="errors" />
  </div>
</template>

<script setup lang="ts">
import type FieldErrors from '~/components/base/form/FieldErrors.vue'
import type { ErrorObject } from '@vuelidate/core'

const props = withDefaults(
  defineProps<{
    label?: string
    help?: string
    attrsLabel?: any
    bottomText?: string
    bigInput?: boolean
    disabled?: boolean
    required?: boolean
    errors?: ErrorObject[]
  }>(),
  {
    label: null,
    help: null,
    attrsLabel: null,
    bottomText: null,
    required: false,
    bigInput: false,
    disabled: false,
    errors: () => [],
  }
)

const formatedLabel = computed(() => {
  // if required in props are true and not '*' in label, we add this
  if (!props.required || props.label.trim().endsWith('*')) {
    return props.label
  }
  return `${props.label} *`
})
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.input-ctn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  .description {
    opacity: 0.7;
  }

  .field-header {
    width: 100%;

    > *:last-child {
      margin-bottom: variables.$space-m;
    }

    &.large-space {
      margin-bottom: variables.$space-l;
    }
  }

  label {
    font-size: variables.$font-size-s;
    font-weight: bold;
    color: variables.$black;
  }

  small {
    font-size: variables.$font-size-xs;
    align-self: flex-end;
    color: variables.$black;
  }

  &.disabled {
    input {
      color: variables.$light-gray;
    }

    label {
      color: variables.$light-gray;
    }

    small {
      color: variables.$light-gray;
    }
  }
}

.label-form {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

<style lang="scss">
@use '~/design/scss/variables';

.input-ctn {
  .disabled {
    input {
      color: variables.$light-gray;
    }
  }

  &.big-input input {
    height: 60px;
    border-radius: 35px;
    font-size: variables.$font-size-3xl;
    line-height: 1;
  }

  @media screen and (min-width: variables.$min-tablet) {
    &.big-input input {
      height: 90px;
      font-size: variables.$font-size-5xl;
      line-height: 1;
      border-radius: variables.$border-radius-s;
    }
  }
}
</style>
