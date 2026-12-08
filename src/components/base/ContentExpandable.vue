<template>
  <div class="outer">
    <div
      class="description-container"
      :class="{
        limited: isLimited && showLess,
      }"
    >
      <div ref="content">
        <slot>
          <TipTapOutput class="description tiptap-output skeletons-text" :content="description" />
        </slot>
      </div>
      <div class="description-limited-transparancy" />
    </div>
    <LpiButton
      v-if="isLimited && !hideSeeMore"
      secondary
      class="no-border skeletons-background"
      :btn-icon="showLess ? 'ChevronDown' : 'ChevronUp'"
      :label="showLess ? label.more : label.less"
      @click.prevent="toggleDescription"
    >
      {{ showLess ? label.more : label.less }}
    </LpiButton>
  </div>
</template>

<script setup lang="ts">
import TipTapOutput from '~/components/base/form/TextEditor/TipTapOutput.vue'
import { throttle } from 'es-toolkit'

import { onResizeElement } from '~/composables/onResize'

const props = withDefaults(
  defineProps<{
    description?: string
    heightLimit: number
    opened?: boolean
    seeMoreLabel?: string
    seeLessLabel?: string
    hideSeeMore?: boolean
  }>(),
  {
    opened: null,
    description: null,
    seeMoreLabel: null,
    seeLessLabel: null,
    hideSeeMore: false,
  }
)

const emit = defineEmits<{
  limited: [boolean]
  expanded: [boolean]
}>()

const showLess = ref(true)
const isLimited = ref(true)
watchEffect(() => {
  emit('limited', isLimited.value)
})
const contentRef = useTemplateRef('content')
const actualHeight = ref(0)
const minHeight = computed(() => Math.min(props.heightLimit, actualHeight.value))
const toggleDescription = () => (showLess.value = !showLess.value)

// if state change, reverse value (oepend = true == showLess = false)
watch(
  () => props.opened,
  (val) => (showLess.value = !val),
  { immediate: true }
)

const checkLimited = throttle(() => {
  if (!contentRef.value) {
    return
  }
  const rect = contentRef.value.getBoundingClientRect()
  actualHeight.value = rect.height
  isLimited.value = rect.height > props.heightLimit
}, 100)

onResizeElement(checkLimited, contentRef, { immediate: true })

const label = computed(() => {
  return {
    less: props.seeLessLabel || $t('common.see-less'),
    more: props.seeMoreLabel || $t('common.see-more'),
  }
})

watchEffect(() => emit('limited', isLimited.value))
watchEffect(() => emit('expanded', !showLess.value))
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.no-border {
  border: 0 !important;
}

.description-container {
  overflow: hidden;
  position: relative;
  transition: height 0.2s;
  height: calc(v-bind('actualHeight') * 1px + 1rem);

  .description-limited-transparancy {
    display: none;
  }

  &.limited {
    height: calc(v-bind('minHeight') * 1px);

    .description-limited-transparancy {
      display: block;
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: calc(v-bind('actualHeight') * 1px / 5);
      background: var(--white);
      background: linear-gradient(0deg, rgb(255 255 255 / 100%) 5%, rgb(255 255 255 / 0%) 100%);
    }
  }
}

.outer {
  .toggle {
    color: var(--primary-dark);
    font-size: variables.$font-size-m;
    cursor: pointer;
    font-weight: 400;
    text-decoration: underline;
  }
}
</style>
