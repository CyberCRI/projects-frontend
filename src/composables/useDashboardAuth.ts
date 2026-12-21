import useUsersStore from '~/stores/useUsers'
// Fournit l'en-tête Authorization envoyé à /api/admin/dashboard.
// POINT D'ADAPTATION (équipe Projects) : brancher ici la session Keycloak du portail
// (store d'authentification existant). Version simple : jeton lu dans le localStorage.
export function useDashboardAuth(): () => string | undefined {
  return () => {
    if (import.meta.server) return undefined
    const usersStore = useUsersStore()
    const raw = usersStore.accessToken
    if (!raw || raw === 'undefined' || raw === 'null') return undefined
    return raw.startsWith('Bearer ') ? raw : `Bearer ${raw}`
  }
}
