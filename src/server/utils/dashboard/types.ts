// Contrat de données du tableau de bord de portail.
// Ce format est celui que la route /api/admin/dashboard renvoie, et celui qui sera stocké en base plus tard.
// Convention : toute valeur qui dépend des comptes exclus est un couple { all, excl }
//   all  = tous les comptes ; excl = sans les comptes d'animation listés dans la configuration.
// Les valeurs issues de Mixpanel sont des valeurs MESURÉES. La page de visualisation affiche
// l'estimation = mesure x meta.coverage.factor pour les indicateurs qui comptent des membres connectés.

export interface Pair {
  all: number
  excl: number
}
export interface PairSeries {
  all: number[]
  excl: number[]
}

export interface NamedViews {
  key: string
  label: string
  views: Pair
}

export interface DashboardData {
  schemaVersion: 1
  meta: {
    orgCode: string
    orgName: string
    portalHost: string
    generatedAt: string // ISO
    months: string[] // 'YYYY-MM', de l'ouverture au mois courant
    openingMonth: string
    excludedAccounts: { labels: string[]; resolved: number } // noms affichés sur le bouton
    // Sources utilisées. mixpanel = false : identifiants absents, seuls les chiffres de l'API sont remplis.
    // Absent des anciennes entrées en cache : à lire comme mixpanel = true.
    // mixpanelError = true : Mixpanel est configuré mais n'a pas répondu, résultat partiel.
    sources?: { mixpanel: boolean; mixpanelError?: boolean }
    coverage: {
      apiLoggedIn: number // comptes de l'organisation avec last_login (API)
      mixpanelSeen: number // parmi eux, comptes vus connectés dans Mixpanel
      ratio: number // mixpanelSeen / apiLoggedIn
      factor: number // facteur moyen pondéré, pour les indicateurs calculés sur toute la période
      byYear: Record<
        string,
        { apiLoggedIn: number; mixpanelSeen: number; ratio: number; factor: number }
      >
      factorByMonth: number[] // facteur à appliquer à chaque mois (celui de son année)
    }
    warnings: string[]
  }
  funnel: {
    invited: number // comptes de l'organisation (API admin-list)
    activated: number // email_verified = true
    loggedIn: number // last_login renseigné
    contributors: Pair // MESURÉ (Mixpanel), à corriger par le facteur
  }
  usage: {
    connectedByMonth: PairSeries // membres connectés distincts / mois (mesuré)
    newConnectedByMonth: PairSeries // première visite connectée / mois (mesuré)
    returning: { atLeast2Months: Pair; atLeast3Months: Pair; total: Pair } // comptes actifs >= n mois
    anonymous: { visitorsByMonth: number[]; pageviewsByMonth: number[] } // brut, non corrigé
  }
  content: {
    total: number
    byVisibility: { public: number; org: number; private: number }
    createdByMonth: number[]
    neverViewed: Pair // fiches jamais consultées par un membre connecté
  }
  interest: {
    consultationsByMonth: PairSeries // consultations de fiches par des membres connectés (mesuré)
    topFiches: Array<NamedViews & { visibility: string; readers: Pair }> // classées par consultations
    topFichesByReaders: Array<NamedViews & { visibility: string; readers: Pair }> // classées par lecteurs (personnes distinctes)
    categories: NamedViews[]
    fichesByGroup: { direct: NamedViews[]; level1: NamedViews[] } // consultations regroupées par groupe porteur
    groupPages: { direct: NamedViews[]; level1: NamedViews[] } // pages de groupes visitées
  }
  access: {
    blocked: Pair // pages 404 sur des fiches, membres connectés (mesuré)
    byCause: { org: Pair; private: Pair; deleted: Pair }
  }
  community: {
    contributors: Pair // = funnel.contributors
    byAction: Array<{ key: string; label: string; users: Pair; exact?: boolean }> // exact : lu dans la base, sans estimation
    comments: { fichesWithComments: number; total: number }
  }
}
