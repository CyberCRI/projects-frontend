<script setup lang="ts">
import { defaultOrganizationAgentForm, useOrganizationAgentForm } from '~/form/agent'
import FetchLoader from '~/components/base/FetchLoader.vue'
import { defaultServerHeader } from '~/config/apis'
import useToasterStore from '@/stores/useToaster'
const toaster = useToasterStore()
const { t } = useNuxtI18n()

const {
  data: entityList,
  status: statusPublicList,
  refresh: refreshAgents,
} = useFetch('/api/agent/public-list', defaultServerHeader())

const {
  data: organizationAgent,
  status: statusOrganizationAgents,
  refresh: refreshSideAgent,
} = useFetch('/api/organization-agents', defaultServerHeader())

defineExpose({ refreshAgents, refreshSideAgent })

const assistantOptions = computed(() => [
  { label: t('organization-agents.default'), value: 0 },
  ...(entityList.value || []).map((agent) => ({
    label: agent.title,
    value: agent.id,
  })),
])

const defaultLocalForm = () => {
  const local = defaultOrganizationAgentForm()
  if (organizationAgent.value) {
    organizationAgent.value.organizationAgents.forEach((agent) => {
      local[agent.agentType] = agent.id
    })
  }
  return local
}

const { form, errors, reset } = useOrganizationAgentForm({ default: defaultLocalForm() })
watch(
  organizationAgent,
  () => {
    reset(defaultLocalForm())
  },
  { deep: true }
)

const isSaving = ref(false)

const submit = () => {
  isSaving.value = true
  $fetch(
    '/api/organization-agents',
    defaultServerHeader({
      method: 'post',
      body: form.value,
    })
  )
    .then(() => refreshSideAgent())
    .then(() => toaster.pushSuccess(t('organization-agents.save-success')))
    .catch((e) => {
      console.error(e)
      toaster.pushError(t('organization-agents.save-error'))
    })
    .finally(() => (isSaving.value = false))
}
</script>

<template>
  <FetchLoader :status="[statusPublicList, statusOrganizationAgents]">
    <FormPanel :asyncing="isSaving" :show-cancel="false" @confirm="submit">
      <div class="form-section">
        <Field :label="$t('organization-agents.type.SideAssistant')" :errors="errors.SideAssistant">
          <LpiSelect v-model="form.SideAssistant" :options="assistantOptions" />
        </Field>

        <Field :label="$t('organization-agents.type.HomeSummary')" :errors="errors.HomeSummary">
          <LpiSelect v-model="form.HomeSummary" :options="assistantOptions" />
        </Field>
      </div>
    </FormPanel>
  </FetchLoader>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.loader {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.form-section ~ .form-section {
  margin-top: 1rem;
}

.form-section-title {
  color: variables.$primary-dark;
  font-size: 1.3em;
  padding-block: 1rem;
}
</style>
