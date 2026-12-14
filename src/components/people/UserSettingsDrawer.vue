<script setup lang="ts">
import { defaultProfileSettings, useProfileSettingsForm } from '~/form/profile'
import VisibilityButton from '~/components/base/form/VisibilityButton.vue'
import type { UserSettingsForm } from 'shared-projects-frontend/models'
import useOrganizationsStore from '~/stores/useOrganizations'
import { patchUser } from 'shared-projects-frontend/apis'
import Field from '~/components/base/form/Field.vue'
import useUsersStore from '~/stores/useUsers'
import { formEqual } from '~/form/base'

withDefaults(
  defineProps<{
    isOpened?: boolean
  }>(),
  {
    isOpened: false,
  }
)

const emit = defineEmits<{
  close: []
}>()

const { t } = useNuxtI18n()

const userStore = useUsersStore()
const organizationStore = useOrganizationsStore()
const organizationCode = useOrganizationCode()

const defaultLocalForm = (): UserSettingsForm => {
  return {
    ...defaultProfileSettings(),
    ...userStore.settings,
  }
}

const { form, errors, validate, jumpToFirstError, formFieldTargetIds } = useProfileSettingsForm({
  default: defaultLocalForm(),
})
const asyncing = ref(false)

const isEqual = useBlockNavigation(() => formEqual(form.value, defaultLocalForm()))
const toaster = useToaster()
const onSubmit = async () => {
  if (!(await validate())) {
    return jumpToFirstError()
  }
  asyncing.value = true
  return patchUser(
    organizationCode,
    userStore.id,
    { settings: form.value },
    {
      query: {
        module: 'none',
      },
    }
  )
    .then(() => userStore.refreshUser())
    .then(() => emit('close'))
    .catch(() => {
      toaster.pushError(t('error-update'))
    })
    .finally(() => {
      asyncing.value = false
    })
}
</script>

<template>
  <BaseDrawer
    :is-opened="isOpened"
    :asyncing="asyncing"
    :title="$t('home.organise-block')"
    icon="Cog"
    no-footer
    class="small"
    @close="$emit('close')"
  >
    <FormPanel
      :asyncing="asyncing"
      :is-form-equal="isEqual"
      @close="emit('close')"
      @confirm="onSubmit"
    >
      <div class="list-container m-auto">
        <Field
          v-if="organizationStore.current.enable_ia"
          :label="$t('home.cards.summary')"
          :errors="errors.summary"
          :data-field-target="formFieldTargetIds.summary"
        >
          <VisibilityButton v-model="form.summary" />
        </Field>
        <Field
          :label="$t('home.cards.projects')"
          :errors="errors.projects"
          :data-field-target="formFieldTargetIds.projects"
        >
          <VisibilityButton v-model="form.projects" />
        </Field>
        <Field
          :label="$t('home.cards.profiles')"
          :errors="errors.profiles"
          :data-field-target="formFieldTargetIds.profiles"
        >
          <VisibilityButton v-model="form.profiles" />
        </Field>

        <Field
          :label="$t('home.cards.groups')"
          :errors="errors.groups"
          :data-field-target="formFieldTargetIds.groups"
        >
          <VisibilityButton v-model="form.groups" />
        </Field>

        <Field
          :label="$t('home.cards.events')"
          :errors="errors.events"
          :data-field-target="formFieldTargetIds.events"
        >
          <VisibilityButton v-model="form.events" />
        </Field>
        <Field
          :label="$t('home.cards.news')"
          :errors="errors.news"
          :data-field-target="formFieldTargetIds.news"
        >
          <VisibilityButton v-model="form.news" />
        </Field>
        <Field
          :label="$t('home.cards.announcements')"
          :errors="errors.announcements"
          :data-field-target="formFieldTargetIds.announcements"
        >
          <VisibilityButton v-model="form.announcements" />
        </Field>

        <Field
          :label="$t('home.cards.publications')"
          :errors="errors.publications"
          :data-field-target="formFieldTargetIds.publications"
        >
          <VisibilityButton v-model="form.publications" />
        </Field>
      </div>
    </FormPanel>
  </BaseDrawer>
</template>
