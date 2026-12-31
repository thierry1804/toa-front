export type CustomKpiDisplayType = 'table' | 'bar' | 'pie'

export interface CustomKpiDefinition {
  id: string
  label: string
  entite: string
  dimension: string
  metrique: 'count' | 'percentage'
  statutFiltre: string | null
  displayType: CustomKpiDisplayType
  createdAt: string
}

export interface CustomKpiOptions {
  entities: string[]
  dimensions: Record<string, string[]>
  statuts: Record<string, string[]>
  displayTypes: CustomKpiDisplayType[]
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
  displayType: CustomKpiDisplayType
}
