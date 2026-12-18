<script setup lang="ts">
import type { TranslatedProject, TranslatedProjectTab } from 'shared-projects-frontend/models'
import { patchProject, postProjectImage } from 'shared-projects-frontend/apis'
import { defaultProjectForm, useProjectDescriptionForm } from '~/form/project'
import { refreshProjectData } from '~/composables/project/refreshProject'
import type { ProviderParams } from 'shared-projects-frontend/interfaces'
import BaseModuleTab from '~/components/modules/BaseModuleTab.vue'
import { roomKeyFromParams } from 'shared-projects-frontend/lib'
import useOrganizationsStore from '~/stores/useOrganizations'
import FormPanel from '~/components/base/FormPanel.vue'
import { getFirstTextNotEmpty } from '~/functs/tiptap'
import { getTemplateType } from '~/functs/tabs'
import { formEqual } from '~/form/base'
import analytics from '~/analytics'
import { pick } from 'es-toolkit'

const props = withDefaults(
  defineProps<{
    project: TranslatedProject
    tab: TranslatedProjectTab
    // eslint-disable-next-line vue/no-unused-properties
    editable?: boolean
    loading?: boolean
  }>(),
  {
    editable: true,
    loading: false,
  }
)

const toaster = useToaster()
const { t } = useNuxtI18n()
const asyncing = ref(false)
const inSoloMode = ref(false)
const socketReady = ref(false)
const router = useRouter()
const organizationsStore = useOrganizationsStore()

const providerParams = computed<ProviderParams>(() => {
  return {
    type: 'project-description',
    projectId: props.project.id,
    organizationId: organizationsStore.current.id,
  }
})
const room = computed(() => roomKeyFromParams(providerParams.value))

const defaultLocalForm = () => {
  const defaultForm = pick(defaultProjectForm(), ['description'])
  const newForm = { ...defaultForm }

  newForm.description =
    getFirstTextNotEmpty([
      props.project.description,
      getTemplateType('description', props.project.template)?.content_item,
    ]) || newForm.description
  return newForm
}

const { isValid, form, errors, reset, jumpToFirstError, formFieldTargetIds } =
  useProjectDescriptionForm()

watch(
  () => props.project.description,
  () => reset(defaultLocalForm()),
  { immediate: true }
)

const { stateModals, openModals, closeModals, closeAllModals } = useModals({
  saveChange: false,
  saveSolo: false,
  unauthorized: false,
})

const isFormEqual = useBlockNavigation(() =>
  formEqual(form.value, defaultLocalForm(), { html: ['description'] })
)

// callback

const saveDescriptionImage = (file: File) => {
  const formData = new FormData()
  formData.append('file', file, file.name)
  return postProjectImage(props.project.id, formData)
}

const redirect = () => {
  closeAllModals()
  router.push({
    name: 'projectDescription',
    params: {
      slugOrId: props.project.slug || props.project.id,
    },
  })
}

const onSubmit = () => {
  if (!isValid.value) {
    jumpToFirstError()
    return
  }

  asyncing.value = true

  const body = {
    description: form.value.description,
  }

  patchProject(props.project.id, body, { query: { modules: 'none' } })
    .then(() => {
      analytics.project.updateDescription({ id: props.project.id, title: props.project.title })
      toaster.pushSuccess(t('toasts.description-update.success'))
      refreshProjectData(props.project).then(() => {
        redirect()
      })
    })
    .catch(() => toaster.pushError(t('toasts.description-update.error')))
    .then(() => (asyncing.value = false))
}

const checkClose = () => {
  if (isFormEqual.value) {
    redirect()
  } else {
    openModals('saveChange')
  }
}

const checkSubmit = () => {
  if (inSoloMode.value) {
    openModals('saveSolo')
  } else {
    onSubmit()
  }
}
</script>

<template>
  <BaseModuleTab :title="tab.$t.title">
    <FormPanel
      :confirm-action-disabled="!isValid || (!inSoloMode && !socketReady)"
      :is-form-equal="isFormEqual"
      :asyncing="asyncing"
      @close="checkClose"
      @confirm="checkSubmit"
    >
      <ClientOnly>
        <TipTapCollaborativeEditor
          v-if="!loading"
          ref="tiptapEditor"
          v-model="form.description"
          :room="room"
          save-icon-visible
          :provider-params="providerParams"
          :save-image-callback="saveDescriptionImage"
          mode="full"
          class="skeletons-background"
          :disable-save="asyncing"
          :errors="errors.description"
          :data-field-target="formFieldTargetIds.description"
          @unauthorized="openModals('unauthorized')"
          @saved="checkSubmit"
          @socket-ready="socketReady = $event"
          @falled-back-to-solo-edit="inSoloMode = true"
        />
      </ClientOnly>
    </FormPanel>
  </BaseModuleTab>
  <!-- drawer -->

  <ConfirmModal
    v-if="stateModals.unauthorized"
    :title="$t('multieditor.unauthorized')"
    :content="$t('message.error-default')"
    :cancel-button-label="$t('common.ok')"
    no-second-button
    @cancel="redirect"
  />

  <ConfirmModal
    v-if="stateModals.saveChange"
    :title="$t('form.quit-without-saving-title')"
    :content="$t('common.confirm-close')"
    @cancel="closeModals('saveChange')"
    @confirm="redirect"
  />

  <ConfirmModal
    v-if="stateModals.saveSolo"
    :title="$t(`multieditor.server-unconnectable.confirm-save-title`)"
    :content="$t(`multieditor.server-unconnectable.confirm-save-text`)"
    :confirm-button-label="$t('common.save')"
    :cancel-button-label="$t('common.cancel')"
    :asyncing="asyncing"
    @cancel="closeModals('saveSolo')"
    @confirm="onSubmit"
  />
</template>
