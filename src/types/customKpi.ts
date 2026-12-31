export type CustomKpiDisplayType = 'table' | 'bar' | 'pie' | 'line' | 'area' | 'donut'
export type CustomKpiSortOrder = 'valueDesc' | 'valueAsc' | 'labelAsc'
export type CustomKpiColorTheme = 'default' | 'ocean' | 'sunset' | 'forest' | 'mono'

export interface CustomKpiDefinition {
  id: string
  label: string
  entite: string
  dimension: string
  metrique: 'count' | 'percentage'
  statutFiltre: string | null
  displayType: CustomKpiDisplayType
  sortOrder: CustomKpiSortOrder
  topN: number | null
  colorTheme: CustomKpiColorTheme
  showDataLabels: boolean
  createdAt: string
}

export interface CustomKpiOptions {
  entities: string[]
  dimensions: Record<string, string[]>
  statuts: Record<string, string[]>
  displayTypes: CustomKpiDisplayType[]
  sortOrders: CustomKpiSortOrder[]
  colorThemes: CustomKpiColorTheme[]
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
  sortOrder: CustomKpiSortOrder
  topN: number | null
  colorTheme: CustomKpiColorTheme
  showDataLabels: boolean
}
