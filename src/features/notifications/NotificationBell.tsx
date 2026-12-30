import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Bell, X } from "lucide-react";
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

  const { unreadCount, items, markRead, markAllRead, remove, removeAll } = useNotifications();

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
        <div
          className="fixed inset-0 z-40 bg-black/20 sm:hidden"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 rounded-lg border border-gray-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1 sm:w-80 sm:ring-1 sm:ring-black/5">
          <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
            <p className="text-sm font-semibold text-gray-900">{t("push.panel.title")}</p>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllRead()}
                  className="text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                  {t("push.panel.markAllRead")}
                </button>
              )}
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => removeAll()}
                  className="text-xs font-medium text-gray-500 hover:text-red-600"
                >
                  {t("push.panel.deleteAll")}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-3 py-2.5">
            <span className="text-xs font-medium text-gray-700">{t("push.panel.label")}</span>
            {!isPushSupported() ? (
              <span className="text-[11px] text-gray-400">{t("push.panel.unsupported")}</span>
            ) : pushPermission === "denied" ? (
              <span className="text-[11px] text-gray-400">{t("push.panel.blocked")}</span>
            ) : (
              <button
                type="button"
                role="switch"
                aria-checked={pushPermission === "granted"}
                aria-label={
                  pushPermission === "granted" ? t("push.panel.disable") : t("push.panel.enable")
                }
                disabled={isSubscribing}
                onClick={async () => {
                  if (pushPermission === "granted") {
                    await unsubscribe();
                    setPushPermission("default");
                  } else {
                    await subscribe();
                    setPushPermission(Notification.permission);
                  }
                }}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  pushPermission === "granted" ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    pushPermission === "granted" ? "translate-x-[18px]" : "translate-x-[2px]"
                  }`}
                />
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
                <li
                  key={item.id}
                  className={`flex items-start gap-1 border-b border-gray-50 ${item.read ? "" : "bg-blue-50/60"}`}
                >
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2.5 text-left transition-colors hover:bg-gray-50"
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
                  <button
                    type="button"
                    aria-label={t("push.panel.delete")}
                    onClick={() => remove(item.id)}
                    className="shrink-0 p-2.5 text-gray-400 hover:text-red-600"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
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
