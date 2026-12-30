import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationApi } from '@/api/notificationApi'
import { useAuthStore } from '@/store/auth.store'

const NOTIFICATIONS_KEY = ['notifications'] as const
const REFETCH_MS = 60_000

export function useNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: notificationApi.list,
    staleTime: REFETCH_MS,
    refetchInterval: REFETCH_MS,
    enabled: isAuthenticated,
  })

  const markRead = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })

  const markAllRead = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })

  const remove = useMutation({
    mutationFn: notificationApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })

  const removeAll = useMutation({
    mutationFn: notificationApi.removeAll,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  })

  return {
    unreadCount: query.data?.unreadCount ?? 0,
    items: query.data?.items ?? [],
    isLoading: query.isLoading,
    markRead: markRead.mutate,
    markAllRead: markAllRead.mutate,
    remove: remove.mutate,
    removeAll: removeAll.mutate,
  }
}

export function invalidateNotifications(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
}
