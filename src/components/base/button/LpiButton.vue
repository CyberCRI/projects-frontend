<template>
  <component
    :is="is"
    :class="{
      secondary,
      disabled,
      'icon-only': iconOnly,
      'reversed-order': reversedOrder,
    }"
    :disabled="disabled"
    :aria-label="ariaLabel ?? label"
    :title="ariaLabel ?? label"
    type="button"
    rel="noopener"
    class="lpi-button shadow-box"
    :to="to"
    @mouseover.prevent="openModals('btnHover')"
    @mouseleave.prevent="closeModals('btnHover')"
  >
    <ButtonContent :label="showLabel" :btn-icon="btnIcon" :no-text-transform="noTextTransform" />
  </component>
</template>

<script setup lang="ts">
import type { IconImageChoice } from '~/functs/IconImage'
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    label?: string
    secondary?: boolean
    btnIcon?: IconImageChoice | 'LoaderSimple'
    disabled?: boolean
    reversedOrder?: boolean
    noTextTransform?: boolean
    ariaLabel?: string
    to?: RouteLocationRaw
    color?: 'primary-dark' | 'red' | 'gray' | 'white'
    textColor?: 'primary-dark' | 'red' | 'gray' | 'white'
    labelHover?: boolean
  }>(),
  {
    label: null,
    secondary: false,
    btnIcon: null,
    disabled: false,
    reversedOrder: false,
    noTextTransform: false,
    ariaLabel: '',
    to: null,
    color: 'primary-dark',
    textColor: 'white',
    labelHover: false,
  }
)

const { stateModals, openModals, closeModals } = useModals({ btnHover: false })
const { isTablet } = useViewportWidth()

const iconOnly = computed(() => (!props.label || !props.label.length) && props.btnIcon)

const is = computed(() => (props.to ? resolveComponent('NuxtLink') : 'button'))

const showLabel = computed(() =>
  stateModals.value.btnHover || !props.labelHover || isTablet.value ? props.label : ''
)
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.lpi-button {
  --color: v-bind(`var(--${color}) `);
  --text-color: v-bind(`var(--${textColor}) `);

  display: flex;
  flex-flow: row nowrap;
  justify-content: center;
  align-items: center;
  border: variables.$border-width-s solid var(--color);
  border-radius: variables.$border-radius-50;
  font-weight: 700;
  font-size: variables.$font-size-m;
  line-height: variables.$line-height-tight;
  transition: 0.15s all ease-in-out;
  cursor: pointer;
  will-change: transform;
  overflow: hidden;
  background: var(--color);
  color: var(--text-color);
  height: 35px;
  padding: variables.$space-s variables.$space-l;
  box-sizing: border-box;
  gap: variables.$space-s;

  &.reversed-order {
    flex-flow: row-reverse nowrap;
  }

  &.disabled {
    opacity: 0.4;
    cursor: not-allowed;
    pointer-events: none;
  }

  &.secondary {
    background: transparent;
    color: var(--color);
    fill: var(--color);

    &.white-bg {
      // temp fix class used is ProjectDescriptionTab. TODO: fix cleanly while refactoring this component
      background-color: var(--white);
    }
  }

  &.icon-only {
    border-radius: 50%;
    width: 35px;
    padding: 0;
  }

  &.borderless {
    border: 0 none;
  }

  &.squarish {
    border-radius: variables.$border-radius-s;
  }

  &.unpad {
    padding-left: 0;
    padding-right: 0;
  }

  &.no-height {
    height: auto;
  }

  &.not-centered {
    text-align: left;
  }
}

.lpi-button :deep(svg) {
  transition: 0.15s fill ease-in-out;
  fill: var(--text-color);
}

.lpi-button.secondary :deep(svg) {
  fill: var(--color);
}

.lpi-button.small {
  font-size: 0.8rem;
  height: auto;
  padding: 0.3rem 0.9rem;
}
</style>
