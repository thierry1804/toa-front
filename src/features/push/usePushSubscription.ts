import { useCallback, useState } from 'react'
import { pushApi } from '@/api/pushApi'

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const array = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) array[i] = rawData.charCodeAt(i)
  return array
}

export function isPushSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export function usePushSubscription() {
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isPushSupported()) return false

    setIsSubscribing(true)
    setError(null)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') return false

      const registration = await navigator.serviceWorker.ready
      const publicKey = await pushApi.getVapidPublicKey()
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      })

      await pushApi.subscribe(subscription.toJSON() as PushSubscriptionJSON)
      return true
    } catch {
      setError('subscribe_failed')
      return false
    } finally {
      setIsSubscribing(false)
    }
  }, [])

  const unsubscribe = useCallback(async (): Promise<void> => {
    if (!isPushSupported()) return

    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    if (!subscription) return

    const endpoint = subscription.endpoint
    await subscription.unsubscribe()
    await pushApi.unsubscribe(endpoint)
  }, [])

  return { subscribe, unsubscribe, isSubscribing, error }
}
