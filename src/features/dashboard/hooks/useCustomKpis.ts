import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customKpiApi } from '@/api/customKpiApi'
import type { CustomKpiCreate } from '@/types/customKpi'

const CUSTOM_KPIS_KEY = ['custom-kpis'] as const
const CUSTOM_KPI_OPTIONS_KEY = ['custom-kpis', 'options'] as const

export function useCustomKpiOptions(enabled: boolean) {
  return useQuery({
    queryKey: CUSTOM_KPI_OPTIONS_KEY,
    queryFn: customKpiApi.getOptions,
    enabled,
    staleTime: Infinity,
  })
}

export function useCustomKpis(enabled: boolean) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: CUSTOM_KPIS_KEY,
    queryFn: customKpiApi.list,
    enabled,
  })

  const create = useMutation({
    mutationFn: (data: CustomKpiCreate) => customKpiApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CUSTOM_KPIS_KEY }),
  })

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CustomKpiCreate }) => customKpiApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CUSTOM_KPIS_KEY }),
  })

  const remove = useMutation({
    mutationFn: (id: string) => customKpiApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CUSTOM_KPIS_KEY }),
  })

  return {
    definitions: query.data ?? [],
    isLoading: query.isLoading,
    create,
    update,
    remove,
  }
}

export function useCustomKpiData(id: string) {
  return useQuery({
    queryKey: [...CUSTOM_KPIS_KEY, id, 'data'],
    queryFn: () => customKpiApi.getData(id),
    refetchInterval: 60_000,
  })
}
