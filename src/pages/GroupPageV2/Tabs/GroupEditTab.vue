<script setup lang="ts">
import { email, helpers, maxLength, required } from '@vuelidate/validators'
import useValidate from '@vuelidate/core'

import {
  deleteGroupHeader,
  getGroup,
  patchGroup,
  patchGroupHeader,
  postGroup,
  postGroupHeader,
} from 'shared-projects-frontend/apis'

import useToasterStore from '~/stores/useToaster'
import useUsersStore from '~/stores/useUsers'

import { useLpiHead2 } from '~/composables/useLpiHead'

import { usePermissionGroup } from '~/composables/usePermissions/useGroupPermissions'
import { imageSizesFormData, pictureApiToImageSizes } from '~/functs/imageSizesUtils'
import { refreshGroupData } from '~/composables/groups/refreshGroup'
import type { AsyncDataRequestStatus } from 'nuxt/app'
import { isEqual } from 'es-toolkit'
import analytics from '~/analytics'

const props = defineProps({
  groupIdOrSlug: {
    type: [Number, String],
    default: null,
  },
  postCancelRouteFactory: {
    type: [Function, null],
    default: null,
  },

  postUpdateRouteFactory: {
    type: [Function, null],
    default: null,
  },

  postCreateRouteFactory: {
    type: [Function, null],
    default: null,
  },
})

const emit = defineEmits(['close', 'reload-group'])
const toaster = useToasterStore()
const groupData = ref(null)

const organizationCode = useOrganizationCode()
const usersStore = useUsersStore()

const { canCreateGroup, canEditGroup } = usePermissionGroup(computed(() => groupData.value?.id))
const route = useRoute()
const router = useRouter()
const { t } = useNuxtI18n()

const isFormCorrect = ref(true)

const form = ref({
  name: '',
  description: '',
  short_description: '',
  email: '',
  type: '', // TODO ??? "club" | "group"?
  parentGroup: null, // group object
  organization: '',
  members: [],
  sdgs: [],
  tags: [],
  locations: [],
  featuredProjects: [],
  header_image: null,
  imageSizes: null,
  publication_status: 'public',
})

const { startEditWatcher, stopEditWatcher } = useEditWatcher(form)

const isSaving = ref(false)

const rules = computed(() => ({
  form: {
    name: {
      required: helpers.withMessage(t('group.form.name-errors.required'), required),
      maxLengthValue: helpers.withMessage(t('group.form.name-errors.max'), maxLength(120)),
    },
    email: {
      email: helpers.withMessage(t('profile.edit.general.professional-email.is-email'), email),
    },
    short_description: {
      maxLengthValue: helpers.withMessage(
        t('group.form.short-description-errors.max'),
        maxLength(150)
      ),
    },
    publication_status: {
      required: helpers.withMessage(t('group.form.publication-status-errors.required'), required),
    },
  },
}))

const v$ = useValidate(rules, { form })

const formIsInvalid = computed(() => v$.value.$invalid)

const isEdit = computed(() => !!props.groupIdOrSlug)
// use group's org code if availabe
// to allow edition of groups on the meta portal (PROJ-1032)
const orgCode = computed(() => groupData.value?.organization ?? organizationCode)

const redirectTo404 = () => {
  router.replace({
    name: 'page404',
    params: { pathMatch: route.path.substring(1).split('/') },
  })
}
const cancel = () => {
  if (props.groupIdOrSlug) {
    router.push(
      props.postCancelRouteFactory
        ? props.postCancelRouteFactory(props.groupIdOrSlug)
        : { name: 'Group', params: { groupIdOrSlug: props.groupIdOrSlug } }
    )
  } else {
    router.push(
      props.postCancelRouteFactory ? props.postCancelRouteFactory(null) : { name: 'groups' }
    )
  }
}

const refresh = () => refreshGroupData(groupData.value)

const updateHeader = async (groupId) => {
  // check if header has changed
  if (
    form.value.header_image != groupData.value?.header_image?.url ||
    !isEqual(form.value.imageSizes, pictureApiToImageSizes(groupData.value?.header_image))
  ) {
    if (
      (!(form.value.header_image instanceof File) &&
        groupData.value?.header_image?.id != form.value.header_image?.id &&
        groupData.value?.header_image?.id) ||
      (form.value.header_image instanceof File && groupData.value?.header_image?.id)
    ) {
      await deleteGroupHeader(orgCode.value, groupId, groupData.value.header_image.id)
    }

    const payloadHeader = new FormData()
    if (form.value.imageSizes) imageSizesFormData(payloadHeader, form.value.imageSizes)

    if (form.value.header_image instanceof File) {
      payloadHeader.append('file', form.value.header_image, form.value.header_image.name)

      await postGroupHeader(orgCode.value, groupId, payloadHeader)
      await refresh()

      // TODO: make this in POST when backend allows it
      payloadHeader.delete('file')
    } else if (form.value.imageSizes) {
      // TODO else ?
      await patchGroupHeader(orgCode.value, groupId, payloadHeader)
      refresh()
    }
  }
}

const buildPayload = () => {
  const team = {
    leaders: [],
    managers: [],
    members: [],
  }

  form.value.members.forEach((member) => {
    if (member?.id) {
      if (member.role === 'leader') {
        team.leaders.push(member.id)
      } else if (member.role === 'managers') {
        team.managers.push(member.id)
      } else {
        team.members.push(member.id)
      }
    }
  })

  // save base group
  const payload = {
    name: form.value.name,
    description: form.value.description,
    short_description: form.value.short_description,
    email: form.value.email,
    type: 'group', // this.form.type, // TODO ??? club | group
    sdgs: form.value.sdgs,
    tags: form.value.tags.map((tag) => tag.id),
    parent: form.value.parentGroup?.id || null, // undefined ,
    locations: form.value.locations,
    organization: orgCode.value,
    publication_status: form.value.publication_status,
    team,
    featured_projects: form.value.featuredProjects.map((project) => project.id),
  }

  return payload
}

const createGroup = async () => {
  isSaving.value = true
  try {
    const payload = buildPayload()

    const newGroup = await postGroup(orgCode.value, payload)
    groupData.value = newGroup
    const newGroupId = newGroup.slug || newGroup.id

    // save header
    await updateHeader(newGroupId)

    analytics.group.create(newGroup)

    startEditWatcher()

    // reload current user rights in case they changed
    await usersStore.refreshUser()
    toaster.pushSuccess(t('toasts.group-create.success'))

    router.push(
      props.postCreateRouteFactory
        ? props.postCreateRouteFactory(newGroup.slug || newGroup.id)
        : {
            name: 'Group',
            params: { groupIdOrSlug: newGroup.slug || newGroup.id },
          }
    )
  } catch (error) {
    toaster.pushError(t('toasts.group-create.error'))
    console.error(error)
  } finally {
    isSaving.value = false
  }
}

const updateGroup = async () => {
  isSaving.value = true
  try {
    const payload = buildPayload()
    // @ts-expect-error 2339
    payload.id = props.groupIdOrSlug
    payload.type = form.value.type

    const updatedGroup = await patchGroup(orgCode.value, props.groupIdOrSlug, payload)

    // save header
    await updateHeader(props.groupIdOrSlug)

    analytics.group.update(updatedGroup)

    refresh()

    startEditWatcher()

    // reload current user rights in case they changed
    await usersStore.refreshUser()
    toaster.pushSuccess(t('toasts.group-edit.success'))

    emit('reload-group')

    router.push(
      props.postUpdateRouteFactory
        ? props.postUpdateRouteFactory(props.groupIdOrSlug)
        : { name: 'Group', params: { groupIdOrSlug: props.groupIdOrSlug } }
    )
  } catch (error) {
    toaster.pushError(t('toasts.group-edit.error'))
    console.error(error)
  } finally {
    isSaving.value = false
  }
}

const submit = async () => {
  isFormCorrect.value = await v$.value.$validate()

  if (isFormCorrect.value) {
    isSaving.value = true
    if (isEdit.value) {
      await updateGroup()
    } else {
      await createGroup()
    }
  }
}

const status = ref<AsyncDataRequestStatus>('pending')
onBeforeMount(async () => {
  stopEditWatcher()
  if (!props.groupIdOrSlug) {
    // check right to create (if no grouip id passed) or edit (if group id passed)
    // and 404 if not allowed
    if (!canCreateGroup.value) {
      redirectTo404()
      return
    }
  } else {
    // load data
    // general data
    try {
      const originalGroupData = await getGroup(orgCode.value, props.groupIdOrSlug)
      groupData.value = originalGroupData

      if (!canEditGroup.value) {
        router.push({
          name: 'Group',
          params: { groupIdOrSlug: props.groupIdOrSlug },
        })
        return
      }

      form.value.name = originalGroupData.name
      form.value.description = originalGroupData.description
      form.value.short_description = originalGroupData.short_description
      form.value.email = originalGroupData.email
      form.value.locations = originalGroupData.locations

      form.value.sdgs = [...originalGroupData.sdgs]
      form.value.tags = structuredClone(originalGroupData.tags)
      // first group in hierarchy is always org group
      // witch is not diplayed and considered null parent for the form and api purpose
      // parent group is always the last group in hierarchy
      form.value.parentGroup = originalGroupData.hierarchy?.length
        ? originalGroupData.hierarchy[originalGroupData.hierarchy.length - 1]
        : null
      // @ts-expect-error 2322
      form.value.organization = originalGroupData.organization
      form.value.type = originalGroupData.type
      form.value.publication_status = originalGroupData.publication_status
      // header image
      form.value.header_image = originalGroupData.header_image
      form.value.imageSizes = pictureApiToImageSizes(originalGroupData.header_image)
    } catch (error) {
      console.log(error)
      redirectTo404()
      return
    }
    startEditWatcher()
  }
  status.value = 'success'
})

useLpiHead2({
  title: computed(() => (isEdit.value ? t('group.edit.title') : t('group.create.title'))),
})
</script>
<template>
  <div class="create-group">
    <div class="group-form">
      <!-- do not remove key or group hierarchy will be uncorrectly loaded on meta portal (PROJ-1032) -->
      <FetchLoader :status="status">
        <GroupForm
          :key="groupIdOrSlug"
          ref="groupForm"
          v-model="form"
          :validation="v$"
          :is-add-mode="!groupIdOrSlug"
          @close="$emit('close')"
        />
      </FetchLoader>

      <LpiSnackbar
        v-if="v$.$anyDirty && formIsInvalid"
        class="completed-form-snackbar"
        icon="ExclamationMark"
        type="warning"
      >
        <div v-html="$t('group.form.form-incomplete')" />
      </LpiSnackbar>

      <div class="actions">
        <LpiButton
          :disabled="isSaving"
          :label="$t('common.cancel')"
          :secondary="true"
          class="submit-btn"
          data-test="cancel-group-create-button"
          @click="cancel"
        />
        <LpiButton
          :disabled="formIsInvalid || isSaving"
          :label="$t('common.save')"
          :btn-icon="isSaving ? 'LoaderSimple' : null"
          class="submit-btn"
          data-test="group-create-button"
          @click="submit"
        />
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
@use '~/design/scss/variables';

.create-group {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  max-width: none;
  padding: 0;
}

.header {
  margin-top: variables.pxtorem(110px);
  margin-bottom: variables.$space-xl;

  h1 {
    font-size: variables.$font-size-5xl;
    font-weight: 700;
    text-align: center;
  }

  p {
    font-size: variables.$font-size-m;
    margin: variables.$space-xl 0;
  }

  .help-link {
    color: variables.$primary-dark;
  }
}

.actions {
  display: flex;
  justify-content: center;
  gap: variables.$space-xl;
  margin-top: variables.$space-m;
  margin-bottom: variables.$space-xl;
}
</style>
