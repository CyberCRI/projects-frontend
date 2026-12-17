<template>
  <ToolTip class="share-buttons share-tip shadowed" placement="bottom" trigger="clickToOpen">
    <template #custom-content>
      <div class="share-ctn">
        <LinkButton btn-icon="Facebook" @click="facebookShare" />
        <LinkButton btn-icon="Linkedin" @click="linkedinShare" />
      </div>
    </template>
    <ExternalLabelButton
      class="space-button"
      :label="$t('group.share')"
      btn-icon="Share"
      vertical-layout
      label-on-hover
    />
  </ToolTip>
</template>
<script setup lang="ts">
import type { ProjectAnalytic } from '~/analytics/project.analytic'
import analytics from '~/analytics'

const props = withDefaults(
  defineProps<{
    sharedUrl?: string | URL
    // shared project (for analytics only)
    project?: ProjectAnalytic | null
  }>(),
  {
    sharedUrl: '',
    project: null,
  }
)

const url = computed(() => props.sharedUrl.toString() || window?.location?.origin)

const trackShare = (network: string) => {
  if (props.project) analytics.project.share(props.project, network)
}

const facebookShare = () => {
  trackShare('facebook')
  window?.open(`https://www.facebook.com/sharer/sharer.php?u=${url.value}`)
}
const linkedinShare = () => {
  trackShare('linkedin')
  window?.open(`https://www.linkedin.com/shareArticle?mini=true&url=${url.value}`)
}
</script>
<style lang="scss" scoped>
@use '~/design/scss/variables';

.share-ctn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: variables.$space-m;
  z-index: 1;
  flex-grow: 1;
  flex-shrink: 1;

  --btn-icon-size: 28px;
}
</style>
