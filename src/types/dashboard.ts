export interface KpiValues {
  nbPermisCloturesValides: number
  nbPermisCloturesTotal: number
  tauxCloture: number
  delaiMoyenValidationCdp: number
  tauxIncidents: number | null
  tempsMoyenValidationPlan: number | null
  tempsMoyenValidationPermis: number | null
  avancementMoyen: number | null
}

export interface DashboardKpisGlobal {
  tauxIncidents: number
  tempsMoyenValidationPlan: number
  tempsMoyenValidationPermis: number
  avancementMoyen: number
  nbPermisTotal?: number
  nbPermisValides: number
  nbPermisClotures: number
  nbPermisEnCours: number
  nbPlansValides: number
  nbPlansEnCours: number
  tauxCloture: number
  parSite: { codeSite: string; kpis: KpiValues }[]
  evolution: { periode: string; kpis: KpiValues }[]
}

export interface DashboardKpisSiteItem {
  codeSite: string
  periode: string
  classement: number
  kpis: KpiValues
}

export interface DashboardKpisEvolutionItem {
  periode: string
  codeSite: string
  kpis: KpiValues
}

export interface DashboardKpisFilters {
  codeSite?: string
  periode?: string
  dateDebut?: string
  dateFin?: string
}

export interface PermitsBreakdownRow {
  groupe: string
  count: number
  pct: number
}

export interface DashboardKpisPermitsBreakdown {
  parProcessus: {
    crees: PermitsBreakdownRow[]
    clotures: PermitsBreakdownRow[]
  }
  parEntreprise: {
    crees: PermitsBreakdownRow[]
    clotures: PermitsBreakdownRow[]
  }
}
