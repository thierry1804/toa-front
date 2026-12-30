export interface CustomKpiDefinition {
  id: string
  label: string
  entite: string
  dimension: string
  metrique: 'count' | 'percentage'
  statutFiltre: string | null
  createdAt: string
}

export interface CustomKpiOptions {
  entities: string[]
  dimensions: Record<string, string[]>
  statuts: Record<string, string[]>
}

export interface CustomKpiRow {
  groupe: string
  count: number
  pct?: number
}

export interface CustomKpiData {
  rows: CustomKpiRow[]
  isPct: boolean
}

export interface CustomKpiCreate {
  label: string
  entite: string
  dimension: string
  metrique: 'count' | 'percentage'
  statutFiltre?: string | null
}
