<script setup lang="ts">
import { applyAnnouncement } from 'shared-projects-frontend/apis'
import analytics from '~/analytics'

import TipTapEditor from '~/components/base/form/TextEditor/TipTapEditor.vue'
import TextInput from '~/components/base/form/TextInput.vue'
import BaseDrawer from '~/components/base/BaseDrawer.vue'

import useToasterStore from '~/stores/useToaster'

import type { TranslatedAnnouncement, TranslatedProject } from 'shared-projects-frontend/models'
import { defaultAnnouncementReplyForm, useAnnouncementReplyForm } from '~/form/annoucement'
import Recaptcha from '~/components/base/form/Recaptcha.vue'
import Field from '~/components/base/form/Field.vue'
import useUsersStore from '~/stores/useUsers'
import { formEqual } from '~/form/base'

const props = withDefaults(
  defineProps<{
    isOpened?: boolean
    project: TranslatedProject
    announcement?: TranslatedAnnouncement
  }>(),
  {
    isOpened: false,
    announcement: null,
  }
)

const emit = defineEmits<{
  close: []
}>()

const { t } = useNuxtI18n()

const { stateModals, openModals, closeModals, closeAllModals } = useModals({
  saveChange: false,
})

const userStore = useUsersStore()

const asyncing = ref(false)
const toaster = useToasterStore()

const defaultLocalForm = () => {
  const newForm = defaultAnnouncementReplyForm()
  if (props.project) {
    newForm.project_id = props.project.id
  }

  if (props.announcement) {
    newForm.project_id = props.announcement.project?.id || newForm.project_id
    newForm.announcement_id = props.announcement.id
  }

  // pre add info user
  if (userStore.user) {
    newForm.applicant_firstname = userStore.user.family_name
    newForm.applicant_name = userStore.user.given_name
    newForm.applicant_email = userStore.user.email
  }

  return newForm
}

const { form, errors, isValid, cleanedData, reset } = useAnnouncementReplyForm({
  lazy: true,
})

watch(
  () => [props.isOpened, props.announcement, props.project],
  () => reset(defaultLocalForm()),
  { immediate: true, deep: true }
)

const close = () => {
  closeAllModals()
  emit('close')
}

const isFormEqual = computed(() =>
  formEqual(form.value, defaultLocalForm(), { exclude: ['recaptcha'] })
)

const checkClose = () => {
  if (isFormEqual.value) {
    close()
  } else {
    openModals('saveChange')
  }
}

const onApplyAnnouncement = () => {
  if (!isValid.value) {
    return
  }

  asyncing.value = true
  const body = { ...cleanedData.value }

  return applyAnnouncement(props.project.id, props.announcement.id, body)
    .then(() => {
      analytics.announcement.applyAnnouncementProject({
        project: { id: props.project.id, title: props.project.title },
        announcement: props.announcement,
      })
      toaster.pushSuccess(t('project.apply-succes'))
      close()
    })
    .catch(() => toaster.pushError(t('project.apply-error')))
    .finally(() => (asyncing.value = false))
}
</script>

<template>
  <BaseDrawer
    class="medium"
    :is-opened="isOpened"
    :title="$t('project.announcements')"
    :confirm-action-name="$t('recruit.apply')"
    :confirm-action-disabled="!isValid || isFormEqual"
    :asyncing="asyncing"
    @close="checkClose"
    @confirm="onApplyAnnouncement"
  >
    <div class="list-container">
      <TextInput
        v-model="form.applicant_firstname"
        :label="$t('recruit.firstname')"
        required
        :errors="errors.applicant_firstname"
      />

      <TextInput
        v-model="form.applicant_name"
        :label="$t('recruit.lastname')"
        required
        :errors="errors.applicant_name"
      />

      <TextInput
        v-model="form.applicant_email"
        input-type="email"
        :label="$t('form.email')"
        required
        :errors="errors.applicant_email"
      />

      <Field :label="$t('recruit.about-you')">
        <TipTapEditor
          v-model="form.applicant_message"
          class="w-full"
          name="motivation"
          :errors="errors.applicant_message"
        />
      </Field>

      <Recaptcha v-model="form.recaptcha" :errors="errors.recaptcha" />
    </div>

    <!-- drawer/modal -->
    <ConfirmModal
      v-if="stateModals.saveChange"
      :title="$t('form.quit-without-saving-title')"
      :content="$t('common.confirm-close')"
      @cancel="closeModals('saveChange')"
      @confirm="close"
    />
  </BaseDrawer>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.reply-to {
  margin-bottom: variables.$space-m;
  text-align: center;
  font-size: variables.$font-size-l;
}
</style>
