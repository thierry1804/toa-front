import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { roleActionsApi } from '@/api/roleActionsApi'

export const DASHBOARD_KPIS_ACTION_KEY = 'dashboard.kpis.view'
export const DASHBOARD_KPIS_ROLES = ['ROLE_ADMIN', 'ROLE_HSE', 'ROLE_CHEF_PROJET'] as const

const ROLE_ACTIONS_KEY = ['role-actions', DASHBOARD_KPIS_ACTION_KEY] as const

export function useDashboardKpisPermission() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ROLE_ACTIONS_KEY,
    queryFn: () => roleActionsApi.list(),
    select: (data) => {
      const items = Array.isArray(data) ? data : (data.member ?? [])
      const map = new Map<string, number>()
      for (const entry of items) {
        if (entry.actionKey === DASHBOARD_KPIS_ACTION_KEY) map.set(entry.roleName, entry.id)
      }
      return map
    },
  })

  const grant = useMutation({
    mutationFn: (roleName: string) =>
      roleActionsApi.create({ roleName, actionKey: DASHBOARD_KPIS_ACTION_KEY, bypassOwnership: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ROLE_ACTIONS_KEY }),
  })

  const revoke = useMutation({
    mutationFn: (id: number) => roleActionsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ROLE_ACTIONS_KEY }),
  })

  function toggle(roleName: string) {
    const id = query.data?.get(roleName)
    if (id) revoke.mutate(id)
    else grant.mutate(roleName)
  }

  return {
    grantedByRole: query.data ?? new Map<string, number>(),
    isLoading: query.isLoading,
    isToggling: grant.isPending || revoke.isPending,
    toggle,
  }
}
