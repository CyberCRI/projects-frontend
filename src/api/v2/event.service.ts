import type {
  EventModel,
  QueryFilterEvent,
  OrganizationModel,
} from 'shared-projects-frontend/models'

import type { RefOrRaw } from '~/interfaces/utils'

import {
  getAllEvents as fetchAllEvents,
  getEvent as fetchEvent,
} from 'shared-projects-frontend/apis'
import type { UseAsyncApiConfig, UseAsyncPaginationApiConfig } from '~/api/v2/base.service'

import { onlyRefs } from '~/functs/onlyRefs'

const DEFAULT_CONFIG = {}

type Config = UseAsyncApiConfig<QueryFilterEvent>
type ConfigPagination = UseAsyncPaginationApiConfig<QueryFilterEvent>

export const getAllEvents = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  config: ConfigPagination = {}
) => {
  const { translateEvents } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::events::all`)

  return useAsyncPaginationAPI(
    key,
    ({ config }) =>
      fetchAllEvents(unref(organizationCode), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateEvents(data),
      watch: onlyRefs([organizationCode]),
      ...config,
    }
  )
}

export const getEvent = (
  organizationCode: RefOrRaw<OrganizationModel['code']>,
  eventId: RefOrRaw<EventModel['id']>,
  config: Config = {}
) => {
  const { translateEvent } = useAutoTranslate()
  const key = computed(() => `${unref(organizationCode)}::events::${unref(eventId)}`)

  return useAsyncAPI(
    key,
    ({ config }) =>
      fetchEvent(unref(organizationCode), unref(eventId), {
        ...DEFAULT_CONFIG,
        ...config,
      }),
    {
      translate: (data) => translateEvent(data),
      watch: onlyRefs([organizationCode, eventId]),
      ...config,
    }
  )
}
