import api from '@/lib/axios'
import type { CustomKpiCreate, CustomKpiData, CustomKpiDefinition, CustomKpiOptions } from '@/types/customKpi'

export const customKpiApi = {
  getOptions: () => api.get<CustomKpiOptions>('/api/dashboard/custom-kpis/options').then((r) => r.data),

  list: () => api.get<CustomKpiDefinition[]>('/api/dashboard/custom-kpis').then((r) => r.data),

  create: (data: CustomKpiCreate) =>
    api.post<CustomKpiDefinition>('/api/dashboard/custom-kpis', data).then((r) => r.data),

  update: (id: string, data: CustomKpiCreate) =>
    api.patch<CustomKpiDefinition>(`/api/dashboard/custom-kpis/${id}`, data).then((r) => r.data),

  remove: (id: string) => api.delete(`/api/dashboard/custom-kpis/${id}`),

  getData: (id: string) =>
    api.get<CustomKpiData>(`/api/dashboard/custom-kpis/${id}/data`).then((r) => r.data),
}
