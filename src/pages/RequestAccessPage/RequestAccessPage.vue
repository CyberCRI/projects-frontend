<script setup lang="ts">
import { postAccessRequest } from 'shared-projects-frontend/apis'
import { email, helpers, required } from '@vuelidate/validators'
import { goToKeycloakLoginPage } from '@/api/auth/auth.service'
import useOrganizationsStore from '@/stores/useOrganizations'
import useToasterStore from '@/stores/useToaster'
import useValidate from '@vuelidate/core'
import analytics from '~/analytics'
// import { I18nT } from 'vue-i18n'

const toaster = useToasterStore()
const organizationsStore = useOrganizationsStore()
const router = useRouter()
const { t } = useNuxtI18n()

const form = ref({
  email: '',
  given_name: '',
  family_name: '',
  job: '',
  message: '',
})

const rules = computed(() => ({
  email: {
    required: helpers.withMessage(t('request-access.email.is-required'), required),
    email: helpers.withMessage(t('request-access.email.is-invalid'), email),
  },
  given_name: {
    required: helpers.withMessage(t('request-access.given_name.is-required'), required),
  },
  family_name: {
    required: helpers.withMessage(t('request-access.family_name.is-required'), required),
  },
  job: {
    required: helpers.withMessage(t('request-access.profile-title.is-required'), required),
  },
}))

const v$ = useValidate(rules, form, {
  // ContactDrawer have form/vuelidate, so no scope all child
  $scope: false,
})

const asyncing = ref(false)
const confirm = ref(false)

const showContactUsDrawer = ref(false)
const contactEmail = ref('')

onMounted(async () => {
  contactEmail.value = organizationsStore.current?.contact_email
})

async function requestAccess() {
  await v$.value.$validate()
  if (v$.value.$error) {
    return
  }
  asyncing.value = true
  try {
    const org_code = organizationsStore.current?.code
    const payload = {
      ...form.value,
      organization: org_code,
    }
    await postAccessRequest(org_code, payload)
    analytics.auth.accessRequest()
    confirm.value = true
  } catch (error) {
    if (error?.response?.status === 409) {
      toaster.pushError(t('register.email-already-exists') /* TODO*/)
    } else {
      toaster.pushError(
        `${t('register.save-error')} ${
          // TODO
          error?.response?.data?.error || ''
        }`
      )
    }
    console.error(error)
  } finally {
    asyncing.value = false
  }
}
function cancel() {
  router.push({ name: 'HomeRoot' })
}
function login() {
  goToKeycloakLoginPage()
}
function closeDrawer() {
  showContactUsDrawer.value = false
}

useLpiHead2({
  title: computed(() => t('request-access.title')),
})
</script>
<template>
  <SignUpWrapper
    :sign-up-title="confirm ? $t('request-access.title-confirm') : $t('request-access.title')"
  >
    <transition name="fade" mode="out-in">
      <div v-if="confirm" class="confirm-message">
        <I18nT keypath="request-access.confirmation" tag="p">
          <strong>{{ form.email }}</strong>
        </I18nT>
      </div>
      <div v-else class="form">
        <p class="notice">
          {{ $t('request-access.notice') }}
        </p>
        <div class="form-group">
          <TextInput
            v-model="form.given_name"
            :label="$t('request-access.given_name.label')"
            :placeholder="$t('request-access.given_name.placeholder')"
            data-test="first-name"
            :errors="v$.given_name.$errors"
            @blur="v$.given_name.$validate"
          />
        </div>
        <div class="form-group">
          <TextInput
            v-model="form.family_name"
            :label="$t('request-access.family_name.label')"
            :placeholder="$t('request-access.family_name.placeholder')"
            data-test="last-name"
            :errors="v$.family_name.$errors"
            @blur="v$.family_name.$validate"
          />
        </div>
        <div class="form-group">
          <TextInput
            v-model="form.email"
            :label="$t('request-access.email.label')"
            input-type="email"
            :placeholder="$t('request-access.email.placeholder')"
            data-test="email"
            :errors="v$.email.$errors"
            @blur="v$.email.$validate"
          />
        </div>
        <div class="form-group">
          <TextInput
            v-model="form.job"
            :label="$t('request-access.profile-title.label')"
            :placeholder="$t('request-access.profile-title.placeholder')"
            data-test="title"
            :errors="v$.job.$errors"
            @blur="v$.job.$validate"
          />
        </div>
        <div class="form-group">
          <TextInput
            v-model="form.message"
            :label="$t('request-access.message.label')"
            input-type="textarea"
            :placeholder="$t('request-access.message.placeholder')"
            data-test="message"
          />
        </div>

        <div class="action">
          <LpiButton
            :disabled="asyncing"
            secondary
            :label="$t('common.cancel')"
            :btn-icon="asyncing ? 'LoaderSimple' : null"
            class="cancel-btn"
            data-test="cancel-btn"
            @click="cancel"
          />
          <LpiButton
            :disabled="v$.$invalid || asyncing"
            :label="$t('common.confirm')"
            :btn-icon="asyncing ? 'LoaderSimple' : null"
            class="register-btn"
            data-test="register-btn"
            @click="requestAccess"
          />
        </div>
      </div>
    </transition>
    <template #post-box>
      <div class="extra-links" :class="{ 'is-confirm': confirm }">
        <p v-if="!confirm" class="extra-link extra-login">
          {{ $t('request-access.have-account') }}
          <a href="#" class="link" @click.prevent="login">{{ $t('request-access.login') }}</a>
        </p>
        <p class="extra-link extra-help">
          {{ $t('request-access.need-help') }}
          <a href="#" class="link" @click.prevent="showContactUsDrawer = true">
            {{ $t('request-access.contact-us') }}
          </a>
        </p>
      </div>
    </template>
  </SignUpWrapper>

  <ContactDrawer :is-opened="showContactUsDrawer" @close="closeDrawer" />
</template>
<style lang="scss" scoped>
@use '~/design/scss/variables';

.confirm {
  border-radius: variables.$border-radius-m;
  padding: variables.$space-xl;
}

.notice {
  font-size: variables.$font-size-m;
  margin-bottom: variables.$space-l;
}

.action {
  display: flex;
  padding-bottom: variables.pxtorem(24px);
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: variables.$space-l;

  .register-btn,
  .cancel-btn {
    text-transform: capitalize;
  }
}

.extra-links {
  margin-top: variables.pxtorem(29px);
  width: 100%;
  display: flex;
  flex-flow: row nowrap;
  gap: variables.$space-unit;

  .extra-link {
    flex-basis: 50%;
  }

  .extra-login {
    text-align: left;
  }

  .extra-help {
    text-align: right;
  }

  &.is-confirm {
    .extra-link {
      flex-basis: 100%;
    }

    .extra-help {
      text-align: center;
    }
  }
}

.link {
  display: inline-block; // avoid breaking link on new line
  color: variables.$primary-dark;
  text-decoration: underline;
  font-weight: 400;

  &:hover {
    text-decoration: none;
  }
}

.link-expired {
  width: 90%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 90px auto;

  // padding-top: variables.pxtorem(20px);
}

.title {
  font-size: variables.pxtorem(40px);
  font-weight: 900;
  color: variables.$primary-dark;
  line-height: variables.$line-height-tight;
  margin-bottom: variables.pxtorem(15px);
}

.expired-text {
  font-size: variables.pxtorem(40px);
  line-height: variables.$line-height-squashed;
  text-align: center;
  color: variables.$primary;
  font-weight: 700;
  padding-left: 30px;
  padding-right: 30px;
  padding-bottom: 20px;
  filter: drop-shadow(8px 0 0 #20393d) drop-shadow(-8px 0 0 #20393d) drop-shadow(0 8px 0 #20393d)
    drop-shadow(0 -8px 0 #20393d);
}

.illustration {
  max-width: 500px;
  height: 500px;
  display: flex;
  justify-content: center;
  align-items: end;
  background-size: cover;
  text-align: center;
  margin: 0 auto;
}

.extra-informations {
  // font-size: smaller;
  text-align: center;
  padding-bottom: 40px;

  a {
    font-weight: 700;
    color: variables.$primary-dark;
    text-decoration: underline;
  }
}

.confirm-message strong {
  font-weight: 700;
  color: variables.$primary-dark;
}

.fade-leave-active,
.fade-enter-active {
  transition:
    transform 200ms ease-in-out,
    opacity 200ms ease-in-out;
  transform: translateZ(0) scale(1);
  opacity: 1;
}

.fade-enter-from,
.fade-leave-to {
  transform: translateZ(0) scale(0);

  $opacity: 0;
}
</style>
