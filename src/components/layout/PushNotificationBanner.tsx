import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useHasRole } from '@/features/auth/usePermission'
import { isPushSupported, usePushSubscription } from '@/features/push/usePushSubscription'

/**
 * Propose l'activation des notifications push aux roles qui en recoivent
 * reellement aujourd'hui (soumission/resoumission d'un permis ou d'un plan
 * de prevention en attente de leur decision) — cf. PushNotificationService
 * cote backend.
 */
export function PushNotificationBanner() {
  const { t } = useTranslation()
  const canReceivePush = useHasRole('ROLE_HSE', 'ROLE_CHEF_PROJET', 'ROLE_SUPER_ADMIN')
  const { subscribe, isSubscribing } = usePushSubscription()
  const [dismissed, setDismissed] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission | null>(null)

  useEffect(() => {
    if (isPushSupported()) setPermission(Notification.permission)
  }, [])

  if (!canReceivePush || dismissed || permission !== 'default') return null

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 border-b border-blue-100 bg-blue-50 px-3 py-2 text-sm text-blue-900"
    >
      <span>{t('push.banner.message')}</span>
      <button
        type="button"
        className="touch-target font-medium underline disabled:opacity-50"
        disabled={isSubscribing}
        onClick={async () => {
          const ok = await subscribe()
          setPermission(Notification.permission)
          if (ok || Notification.permission !== 'default') setDismissed(true)
        }}
      >
        {t('push.banner.activate')}
      </button>
      <button
        type="button"
        className="touch-target text-blue-700/70 underline"
        onClick={() => setDismissed(true)}
      >
        {t('push.banner.dismiss')}
      </button>
    </div>
  )
}
