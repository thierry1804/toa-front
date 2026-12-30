import api from '@/lib/axios'

export interface NotificationLogItem {
  id: string
  title: string
  body: string
  url: string | null
  read: boolean
  createdAt: string
}

export interface NotificationLogList {
  unreadCount: number
  items: NotificationLogItem[]
}

export const notificationApi = {
  list: () => api.get<NotificationLogList>('/api/notifications').then((r) => r.data),

  markRead: (id: string) =>
    api.post<{ unreadCount: number }>(`/api/notifications/${id}/read`).then((r) => r.data),

  markAllRead: () =>
    api.post<{ unreadCount: number }>('/api/notifications/read-all').then((r) => r.data),

  remove: (id: string) =>
    api.delete<{ unreadCount: number }>(`/api/notifications/${id}`).then((r) => r.data),

  removeAll: () =>
    api.delete<{ unreadCount: number }>('/api/notifications').then((r) => r.data),
}
