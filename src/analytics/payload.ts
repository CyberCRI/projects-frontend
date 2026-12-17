// Helpers to build analytics payloads with ids and titles only.
// Never send content, descriptions, authors, emails or other free text to Mixpanel.

export interface ProjectRefAnalytic {
  id: string
  title?: string
}

type WithId = { id?: string | number | null }
type WithTitle = WithId & { title?: string | null }

/** Any object with an id and a title (API model, translated model, form...) */
export type TitledRefInput = WithTitle

/**
 * Project reference: id and title (if known)
 */
export const projectRef = (project?: { id?: string | null; title?: string | null } | null) => ({
  id: project?.id ?? null,
  title: project?.title ?? null,
})

/**
 * Object reference: id only (for objects without a title, e.g. comments)
 */
export const idRef = (object?: WithId | null) => ({
  id: object?.id ?? null,
})

/**
 * Object reference: id and title
 */
export const titleRef = (object?: WithTitle | null) => ({
  id: object?.id ?? null,
  title: object?.title ?? null,
})

/**
 * Group reference: id and name (groups have a name, not a title)
 */
export const groupRef = (group?: { id?: string | number | null; name?: string | null } | null) => ({
  id: group?.id ?? null,
  name: group?.name ?? null,
})

export type GroupRefInput = { id?: string | number | null; name?: string | null }
