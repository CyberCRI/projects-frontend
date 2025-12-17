import type { APIParams /*, APIResponseList*/ } from '@/api/types'
// import type { NotificationModel } from '@/models/notifications.model'
import useAPI from '@/composables/useAPI'
import useOrganizationsStore from '@/stores/useOrganizations'

export async function getNotifications(params: APIParams) {
  const organizationsStore = useOrganizationsStore()
  return await useAPI(`organization/${organizationsStore.current?.code}/notification/`, { params }) //.data.value
}
