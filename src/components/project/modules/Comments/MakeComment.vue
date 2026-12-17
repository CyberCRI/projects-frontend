<template>
  <div class="make-comment skeletons-background">
    <div v-if="usersStore.isConnected">
      <TipTapEditor
        :key="editorKey"
        v-model="form.content"
        :errors="errors.content"
        :save-image-callback="saveCommentImage"
        class="comment-description"
        mode="full"
        @image="addImage"
      />

      <div class="action">
        <LpiButton :label="$t('common.cancel')" :secondary="true" @click="cancel" />
        <LpiButton
          :disabled="!canSubmitComment || asyncing || !isValid || isFormEqual"
          :btn-icon="asyncing ? 'LoaderSimple' : null"
          :label="isPrivate ? $t('comment.private-exchange.send') : $t('comment.publish')"
          @click="submit"
        />
      </div>
    </div>
    <div v-else class="no-account">
      <div>{{ $t('comment.need-account') }}</div>
      <div>
        <LpiButton :label="$t('common.login')" @click="goToKeycloakLoginPage" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="GenericComment extends ProjectMessageModel | CommentModel">
import {
  patchProjectMessage,
  postProjectMessage,
  postProjectMessageImage,
  patchComment,
  postComment,
  postCommentImage,
} from 'shared-projects-frontend/apis'
import { goToKeycloakLoginPage } from '@/api/auth/auth.service'

import TipTapEditor from '~/components/base/form/TextEditor/TipTapEditor.vue'

import LpiButton from '~/components/base/button/LpiButton.vue'

import useToasterStore from '~/stores/useToaster'
import useUsersStore from '~/stores/useUsers'

import { v4 as uuidv4 } from 'uuid'

import type {
  ProjectMessageModel,
  TranslatedProject,
  CommentModel,
  ImageModel,
} from 'shared-projects-frontend/models'
import { usePermissionProject } from '~/composables/usePermissions/useProjectPermissions'
import { defaultProjectMessageForm, useProjectMessageForm } from '~/form/messages'
import { usePermissions } from '~/composables/usePermissions/usePermissions'
import { useBlockNavigation } from '~/composables/useBlockNavigation'
import { getFirstTextNotEmpty } from '~/functs/tiptap'
import { getTemplateType } from '~/functs/tabs'
import { formEqual } from '~/form/base'
import analytics from '~/analytics'

const props = withDefaults(
  defineProps<{
    project: TranslatedProject
    repliedComment?: GenericComment
    originalComment?: GenericComment
    isPrivate?: boolean
  }>(),
  {
    repliedComment: null,
    originalComment: null,
    isPrivate: false,
  }
)

const emit = defineEmits<{
  submited: []
  canceled: []
  'comment-posted': [CommentModel]
  'project-message-posted': [ProjectMessageModel]
  'comment-edited': [CommentModel]
  'project-message-edited': [ProjectMessageModel]
}>()

const editorKey = ref(uuidv4())
const refreshEditor = () => (editorKey.value = uuidv4())

const toaster = useToasterStore()
const usersStore = useUsersStore()
const { canCreateComment } = usePermissionProject(computed(() => props.project.id))
const { isAtLeastUser } = usePermissions()

const { t } = useNuxtI18n()

const defaultLocalForm = () => {
  const newForm = defaultProjectMessageForm()

  newForm.project_id = props.project.id

  if (props.repliedComment) {
    newForm.reply_on = newForm.reply_on_id = props.repliedComment.id
  }

  newForm.content =
    getFirstTextNotEmpty([
      props.originalComment?.content,
      getTemplateType('comments', props.project.template)?.content_item,
    ]) || newForm.content

  return newForm
}

const asyncing = ref(false)

const { form, isValid, errors, reset } = useProjectMessageForm({
  default: defaultLocalForm(),
})
watch(
  () => [props.project, props.originalComment, props.repliedComment],
  () => reset(defaultLocalForm()),
  {
    immediate: true,
    deep: true,
  }
)
const isFormEqual = useBlockNavigation(() =>
  formEqual(form.value, defaultLocalForm(), {
    html: ['content'],
  })
)
const canSubmitComment = computed(
  () => !isFormEqual.value && (isAtLeastUser.value || canCreateComment.value)
)

const scrollToNewComment = (comment) => {
  document.getElementById(comment.id)?.scrollIntoView({
    behavior: 'smooth',
  })
}

const addImage = (image: ImageModel) => form.value.images_ids.push(image.id)

const resetForm = () => {
  reset(defaultLocalForm())
  nextTick(() => refreshEditor())
}

const cancel = () => {
  resetForm()
  emit('canceled')
}

const submit = async () => {
  if (props.originalComment) {
    await updateComment().then(() => emit('submited'))
  } else {
    await createComment().then(() => emit('submited'))
  }
}

const createComment = () => {
  asyncing.value = true

  if (props.isPrivate) {
    return postProjectMessage(props.project.id, form.value)
      .then((message) => {
        analytics.projectMessage.projectMessage({
          project: { id: props.project.id, title: props.project.title },
          projectMessage: message,
        })
        toaster.pushSuccess(t('toasts.project-message-create.success'))
        emit('project-message-posted', message)
        nextTick(() => scrollToNewComment(message))
      })
      .catch(() => toaster.pushError(t('toasts.project-message-create.error')))
      .finally(() => {
        resetForm()
        asyncing.value = false
      })
  } else {
    return postComment(props.project.id, form.value)
      .then((comment) => {
        analytics.comment.comment({
          project: { id: props.project.id, title: props.project.title },
          comment,
        })
        toaster.pushSuccess(t('toasts.comment-create.success'))
        resetForm()
        emit('comment-posted', comment)
        nextTick(() => scrollToNewComment(comment))
      })
      .catch(() => toaster.pushError(t('toasts.comment-create.error')))
      .finally(() => {
        asyncing.value = false
      })
  }
}

const updateComment = async () => {
  asyncing.value = true

  if (props.isPrivate) {
    return patchProjectMessage(props.project.id, props.originalComment.id, form.value)
      .then((message) => {
        analytics.projectMessage.updateProjectMessage({
          project: { id: props.project.id, title: props.project.title },
          projectMessage: message,
        })
        toaster.pushSuccess(t('toasts.project-message-update.success'))
        emit('project-message-edited', message)
      })
      .catch(() => toaster.pushError(t('toasts.project-message-update.error')))
      .finally(() => (asyncing.value = false))
  } else {
    return patchComment(props.project.id, props.originalComment.id, form.value)
      .then((message) => {
        analytics.projectMessage.updateProjectMessage({
          project: { id: props.project.id, title: props.project.title },
          projectMessage: message,
        })
        toaster.pushSuccess(t('toasts.comment-update.success'))
        emit('comment-edited', message)
      })
      .catch(() => toaster.pushError(t('toasts.comment-update.error')))
      .finally(() => (asyncing.value = false))
  }
}

// Methods
const saveCommentImage = (file: File) => {
  const formData = new FormData()
  formData.append('file', file, file.name)

  if (props.isPrivate) {
    return postProjectMessageImage(props.project.id, formData)
  } else {
    return postCommentImage(props.project.id, formData)
  }
}
</script>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.make-comment {
  .action {
    display: flex;
    gap: variables.$space-m;
    justify-content: flex-end;
    margin-top: variables.$space-m;
  }

  .no-account {
    background-color: variables.$almost-white;
    padding: variables.$space-m;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}

.comment-description :deep(.editor-content) {
  max-height: 60vh;
}
</style>
