<script setup lang="ts">
import { patchUser } from 'shared-projects-frontend/apis'

import useOrganizations from '~/stores/useOrganizations'
import useToasterStore from '~/stores/useToaster'
import useUsersStore from '~/stores/useUsers'
import analytics from '~/analytics'

const organizationsStore = useOrganizations()
const organizationCode = useOrganizationCode()
const usersStore = useUsersStore()
const toaster = useToasterStore()

const { t } = useNuxtI18n()

const signedTerms = computed(() => usersStore.user?.signed_terms_and_conditions || {})

const lastApprovedVersion = computed(() => {
  if (!usersStore.isConnected) return null
  return signedTerms.value?.[organizationCode]?.version || null
})

const lastApprovedDate = computed(() => {
  if (!usersStore.isConnected) return null
  return signedTerms.value?.[organizationCode]?.date || null
})

const needsAproval = computed(() => {
  if (!usersStore.isConnected) return false
  // if (!lastApprovedVersion.value) return true
  if (!lastApprovedDate.value) return true
  if (organizationsStore.termsUpdatedAt) {
    const lastApproval = new Date(lastApprovedDate.value).toISOString()
    const updateDate = new Date(organizationsStore.termsUpdatedAt).toISOString()
    return updateDate > lastApproval
    // return organizationsStore.termsVersion > lastApprovedVersion.value
  }
  return false
})

const termsDateStr = computed(() =>
  organizationsStore.termsUpdatedAt
    ? new Date(organizationsStore.termsUpdatedAt).toLocaleString()
    : ''
)

const firstnotice = useTemplateRef('firstnotice')
const hasReadAll = ref(false)

const onTosScroll = (e) => {
  const scrollable = e.target
  const maxScroll = Math.floor(scrollable.scrollHeight - scrollable.offsetHeight) - 8
  if (Math.ceil(scrollable.scrollTop) >= maxScroll) {
    // reached bottom
    hasReadAll.value = true
  }
}

const isAsyncing = ref(false)

watchEffect(() => {
  if (needsAproval.value && firstnotice.value)
    onTosScroll({ target: firstnotice.value?.parentElement })
})

const onTermApproved = async () => {
  const user = usersStore.userFromApi
  if (!user) return
  isAsyncing.value = true
  const payload = {
    signed_terms_and_conditions: {
      ...signedTerms?.value,
      [organizationCode]: {
        version: organizationsStore.termsVersion,
        date: new Date().toISOString(),
      },
    },
  }
  try {
    await patchUser(organizationCode, user.id, payload)
    analytics.auth.termsAccepted(organizationsStore.termsVersion)
    await usersStore.refreshUser()
    if (window?.lpiSharedWorker) {
      window?.lpiSharedWorker.port.postMessage({
        type: 'TOS_ACCEPTED',
        payload: JSON.parse(JSON.stringify(payload.signed_terms_and_conditions)),
      })
    }
  } catch (err) {
    console.error(err)
    toaster.pushError(t('tos.error-approving'))
    // mock acceptance (non persited past next reload)
    // to still allow navigation in case of trouble
    user.signed_terms_and_conditions = payload.signed_terms_and_conditions
  } finally {
    isAsyncing.value = false
  }
}
</script>
<template>
  <BaseModal
    v-if="needsAproval"
    modal-id="approve-terms-modal"
    :can-close="false"
    @content-scroll="onTosScroll"
  >
    <template #header-title>{{ $t('tos.approve-title') }}</template>
    <template #content>
      <p v-if="lastApprovedVersion" ref="firstnotice" class="notice instructions">
        {{ $t('tos.evolved') }}
      </p>
      <p v-else ref="firstnotice" class="notice instructions">
        {{ $t('tos.review-and-sign') }}
      </p>
      <p v-if="termsDateStr" class="terms-version">
        {{ $t('admin.terms.version') }} {{ termsDateStr }}
      </p>
      <div class="tos-content">
        <TipTapOutput
          v-if="organizationsStore?.hasTerms"
          :content="organizationsStore?.termsContentTranslated"
        />
        <DefaultTermsOfService v-else />
      </div>
    </template>
    <template #footer>
      <div class="approve-footer">
        <p class="notice" :class="{ transparent: hasReadAll }">
          {{ $t('tos.scroll-notice') }}
        </p>
        <div class="action-buttons">
          <LpiButton
            :disabled="isAsyncing || !hasReadAll"
            :label="$t('tos.approve-button')"
            data-test="approve-terms"
            :btn-icon="isAsyncing ? 'LoaderSimple' : null"
            @click="onTermApproved"
          />
        </div>
      </div>
    </template>
  </BaseModal>
</template>

<style lang="scss" scoped>
@use '~/design/scss/variables';

.notice {
  font-style: italic;
  margin-bottom: 1rem;
  transition: opacity 0.3s ease;
}

.transparent {
  opacity: 0;
}

.instructions {
  background-color: variables.$primary-lighter;
  padding: 1rem;
  border-radius: variables.$border-radius-m;
  text-align: center;
}

.approve-footer {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .action-buttons {
    display: flex;
    flex-flow: row;
    justify-content: center;
    align-items: center;
    gap: 1rem;
  }
}

.terms-version {
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  text-align: right;
  color: variables.$mid-gray;
}
</style>
