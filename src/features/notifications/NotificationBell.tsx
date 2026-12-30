import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Bell } from "lucide-react";
import { isPushSupported, usePushSubscription } from "@/features/push/usePushSubscription";
import { useNotifications } from "@/features/notifications/useNotifications";
import type { NotificationLogItem } from "@/api/notificationApi";

export function NotificationBell() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const { subscribe, unsubscribe, isSubscribing } = usePushSubscription();
  const [pushPermission, setPushPermission] = useState<NotificationPermission | null>(null);
  useEffect(() => {
    if (isPushSupported()) setPushPermission(Notification.permission);
  }, []);

  const { unreadCount, items, markRead, markAllRead } = useNotifications();

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleItemClick(item: NotificationLogItem) {
    if (!item.read) markRead(item.id);
    setOpen(false);
    if (item.url) navigate(item.url);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("push.panel.title")}
        aria-expanded={open}
        className="touch-target relative flex items-center justify-center rounded-full text-gray-600 hover:bg-blue-100/60"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-red-500" />
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 rounded-lg border border-gray-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1 sm:w-80">
          <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
            <p className="text-sm font-semibold text-gray-900">{t("push.panel.title")}</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead()}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                {t("push.panel.markAllRead")}
              </button>
            )}
          </div>

          <div className="border-b border-gray-100 px-3 py-2">
            {!isPushSupported() ? (
              <p className="text-xs text-gray-400">{t("push.panel.unsupported")}</p>
            ) : pushPermission === "granted" ? (
              <button
                type="button"
                onClick={async () => {
                  await unsubscribe();
                  setPushPermission("default");
                }}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                {t("push.panel.disable")}
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubscribing || pushPermission === "denied"}
                onClick={async () => {
                  await subscribe();
                  setPushPermission(Notification.permission);
                }}
                className="text-xs font-medium text-blue-600 hover:text-blue-800 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                {t("push.panel.enable")}
              </button>
            )}
          </div>

          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-gray-400">
                {t("push.panel.empty")}
              </li>
            ) : (
              items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`flex w-full flex-col gap-0.5 border-b border-gray-50 px-3 py-2.5 text-left transition-colors hover:bg-gray-50 ${
                      item.read ? "" : "bg-blue-50/60"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />}
                      <p className="truncate text-sm font-medium text-gray-900">{item.title}</p>
                    </div>
                    <p className="line-clamp-2 text-xs text-gray-500">{item.body}</p>
                    <p className="text-[11px] text-gray-400">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: fr })}
                    </p>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
