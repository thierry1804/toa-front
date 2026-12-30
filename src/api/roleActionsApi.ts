import api from '@/lib/axios'
import type { RoleAction, RoleActionCreate, HydraCollection } from '@/types'

export const roleActionsApi = {
  list: () =>
    api
      .get<HydraCollection<RoleAction>>('/api/role-actions', { params: { pagination: false } })
      .then((r) => r.data),

  create: (data: RoleActionCreate) =>
    api.post<RoleAction>('/api/role-actions', data).then((r) => r.data),

  delete: (id: number) => api.delete(`/api/role-actions/${id}`),
}
