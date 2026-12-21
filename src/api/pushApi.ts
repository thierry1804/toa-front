import api from '@/lib/axios'

export const pushApi = {
  getVapidPublicKey: () =>
    api.get<{ publicKey: string }>('/api/push/vapid-public-key').then((r) => r.data.publicKey),

  subscribe: (subscription: PushSubscriptionJSON) =>
    api.post('/api/push/subscribe', subscription).then(() => undefined),

  unsubscribe: (endpoint: string) =>
    api.delete('/api/push/subscribe', { data: { endpoint } }).then(() => undefined),
}
