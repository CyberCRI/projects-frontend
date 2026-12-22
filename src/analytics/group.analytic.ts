import type { GroupRefInput } from '~/analytics/payload'
import { groupRef } from '~/analytics/payload'
import analytics from '~/analytics'

type Id = string | number

// Ids and group name only
export default {
  /** "Create group" analytic event */
  create(group: GroupRefInput): void {
    analytics.track('create_group', { group: groupRef(group) })
  },
  /** "Update group" analytic event */
  update(group: GroupRefInput): void {
    analytics.track('update_group', { group: groupRef(group) })
  },
  /** "Delete group" analytic event */
  delete(group: GroupRefInput): void {
    analytics.track('delete_group', { group: groupRef(group) })
  },
  /**
   * "Add group members" analytic event
   * @param group
   * @param userIds added members
   * @param role role given, if any
   */
  addMembers(group: GroupRefInput, userIds: Id[], role?: string | null): void {
    analytics.track('add_group_members', {
      group: groupRef(group),
      users: userIds,
      role: role ?? null,
    })
  },
  /** "Remove group member" analytic event */
  removeMember(group: GroupRefInput, userId: Id): void {
    analytics.track('remove_group_member', { group: groupRef(group), user: { id: userId } })
  },
  /** "Add group projects" analytic event */
  addProjects(group: GroupRefInput, projectIds: Id[]): void {
    analytics.track('add_group_projects', { group: groupRef(group), projects: projectIds })
  },
  /** "Remove group project" analytic event */
  removeProject(group: GroupRefInput, projectId: Id): void {
    analytics.track('remove_group_project', { group: groupRef(group), project: { id: projectId } })
  },
  /** "Add group gallery image" analytic event */
  addGalleryImage(group: GroupRefInput, imageId?: Id | null): void {
    analytics.track('add_group_gallery_image', {
      group: groupRef(group),
      image: { id: imageId ?? null },
    })
  },
  /** "Remove group gallery image" analytic event */
  removeGalleryImage(group: GroupRefInput, imageId?: Id | null): void {
    analytics.track('remove_group_gallery_image', {
      group: groupRef(group),
      image: { id: imageId ?? null },
    })
  },
  /**
   * "Update group location" analytic event (no address or coordinates)
   * @param group
   * @param action 'add' | 'update' | 'remove'
   */
  updateLocation(group: GroupRefInput, action: 'add' | 'update' | 'remove'): void {
    analytics.track('update_group_location', { group: groupRef(group), action })
  },
}
