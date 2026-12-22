<template>
  <div v-click-outside="close" class="lpi-dropdown" :class="{ 'is-open': open }">
    <button type="button" class="dropdown toggle-btn" @click.prevent="toggle">
      <span
        class="dropdown-btn"
        :class="{
          empty: !showLabel,
        }"
      >
        {{ showLabel || defaultLabel }}
      </span>
      <IconImage class="caret" :name="open ? 'ChevronUp' : 'ChevronDown'" />
    </button>
    <transition name="slide">
      <div v-if="open" class="lpi-dropdown-choose">
        <div class="dropdown-menu custom-scrollbar">
          <ul>
            <LpiDropDownElement
              v-for="option in props.options"
              :key="option.id"
              :option="option"
              :selected="option.id === selectedOption?.id"
            >
              <template #default="{ option: subOption, selected: subSelected }">
                <slot
                  name="default"
                  :selected="subSelected"
                  :option="subOption"
                  @click.prevent="close"
                />
              </template>
            </LpiDropDownElement>
          </ul>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import type { Option } from '~/components/base/form/LpiDropDownElementButton.vue'
import LpiDropDownElement from '~/components/base/form/LpiDropDownElement.vue'
import IconImage from '~/components/base/media/IconImage.vue'

defineEmits(['close'])

const props = defineProps<{
  defaultLabel: string
  options: Option[]
}>()

const modelValue = defineModel<number | { id: number }>()

const open = ref(false)

const close = () => (open.value = false)
const toggle = () => (open.value = !open.value)

// when value change, close select
watch(() => modelValue.value, close)

// find the correct element form modelValue (modelValue is object from options or the id )
const selectedOption = computed(() => {
  const choice = typeof modelValue.value === 'number' ? modelValue.value : modelValue.value?.id
  const flatChild = (el) => {
    let arr = []
    el.forEach((e) => {
      if (e.children) {
        arr = [...arr, flatChild(e.children)]
      } else {
        arr.push(e)
      }
    })
    return arr
  }
  const flat = flatChild(props.options)
  return flat.find(({ id }) => id === choice)
})

const showLabel = computed(() => {
  return selectedOption.value?.label ?? selectedOption.value?.name ?? selectedOption.value?.value
})
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.lpi-dropdown {
  position: relative;

  &.is-open,
  &.is-open .lpi-dropdown-choose {
    box-shadow: 0 12px 12px rgb(0 0 0 / 30%);
  }
}

.dropdown {
  border: 1px solid variables.$lighter-gray;
  border-radius: variables.$border-radius-s;
  height: variables.pxtorem(50px);
  display: flex;
  justify-content: space-between;
  padding-inline: variables.$space-m;
  align-items: center;
  width: 100%;
  background-color: transparent;

  .dropdown-btn {
    color: variables.$primary-dark;
    font-size: variables.$font-size-m;
    font-weight: 700;

    &.empty {
      opacity: 0.7;
      font-style: italic;
      color: var(--mid-gray);
      font-weight: 500;
    }
  }

  .caret {
    margin-left: variables.$space-l;
    fill: variables.$primary-dark;
    width: variables.pxtorem(20px);
  }
}

.is-open .dropdown {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom: 0;
}

.lpi-dropdown-choose {
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 10;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s;
  transform-origin: top center;
}

.slide-enter-to,
.slide-leave-from {
  transform: translateZ(0) scaleY(1);

  :deep(a) {
    opacity: 0;
  }
}

.slide-enter-from,
.slide-leave-to {
  transform: translateZ(0) scaleY(0) translateY(-2rem);

  :deep(a) {
    opacity: 0;
  }
}

.dropdown-menu {
  background-color: variables.$white;
  border-width: 0 1px 1px;
  border-style: solid;
  border-color: variables.$lighter-gray;
  border-bottom-left-radius: variables.$border-radius-xs;
  border-bottom-right-radius: variables.$border-radius-xs;
  max-height: variables.pxtorem(450px);
  padding: variables.$space-s variables.$space-xs;
  transition: 0.15s all ease-in-out;
  cursor: pointer;
  will-change: transform;
  overflow-y: scroll;
}
</style>
