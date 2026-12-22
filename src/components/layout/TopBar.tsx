import { useUiStore } from "@/store/ui.store";
import { useAuthStore } from "@/store/auth.store";
import { formatRoleLabel } from "@/data/constant/roles";
import { useLogout } from "@/features/auth/useAuth";
import { useOnline } from "@/hooks/useOnline";
import { usePendingSyncCount } from "@/hooks/usePendingSyncCount";
import { useTranslation } from "react-i18next";
import { Bell, ChevronDown, Menu, RefreshCw, WifiOff, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useIsFieldAgent } from "@/features/terrain/useIsFieldAgent";
import { OfflineSnapshotButton } from "@/components/layout/OfflineSnapshotButton";
import { UserMenu } from "@/components/layout/UserMenu";
import { useRegisterSW } from "virtual:pwa-register/react";
import { isPushSupported, usePushSubscription } from "@/features/push/usePushSubscription";

const FlagFR = () => (
  <svg
    viewBox="0 0 3 2"
    className="h-3 w-4 shrink-0 rounded-sm object-cover"
    aria-hidden
  >
    <rect width="1" height="2" fill="#002395" />
    <rect x="1" width="1" height="2" fill="#ffffff" />
    <rect x="2" width="1" height="2" fill="#ED2939" />
  </svg>
);

const FlagMG = () => (
  <svg
    viewBox="0 0 900 600"
    className="h-3 w-4 shrink-0 rounded-sm object-cover"
    aria-hidden
  >
    <rect width="300" height="600" fill="#ffffff" />
    <rect x="300" width="600" height="300" fill="#fc3d32" />
    <rect x="300" y="300" width="600" height="300" fill="#007e3a" />
  </svg>
);

export function TopBar() {
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);
  const roles = useAuthStore((s) => s.roles);
  const roleLabel = formatRoleLabel(roles);

  const { mutate: logout } = useLogout();
  const isFieldAgent = useIsFieldAgent();
  const isOnline = useOnline();
  const pendingSyncCount = usePendingSyncCount();
  const { t, i18n } = useTranslation();

  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutBlockedOpen, setLogoutBlockedOpen] = useState(false);
  const currentLang = i18n.language?.startsWith("mg") ? "mg" : "fr";

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const { subscribe, isSubscribing } = usePushSubscription();
  const [pushDismissed, setPushDismissed] = useState(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | null>(null);
  useEffect(() => {
    if (isPushSupported()) setPushPermission(Notification.permission);
  }, []);
  const showPushPill = !pushDismissed && pushPermission === "default";

  const handleLogoutClick = () => {
    if (pendingSyncCount > 0 && !isOnline) {
      // Hors ligne avec des actions non synchronisées : on bloque plutôt
      // que de proposer de les perdre, il n'y a aucun moyen de les
      // envoyer avant d'avoir retrouvé une connexion.
      setLogoutBlockedOpen(true);
    } else if (pendingSyncCount > 0) {
      setLogoutConfirmOpen(true);
    } else {
      logout();
    }
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const statusMessage = !isOnline ? t("offline.banner") : null;

  return (
    <header
      className="sticky top-0 z-30 border-b border-blue-100 bg-blue-50 pt-[max(0px,env(safe-area-inset-top))]"
    >
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          {/* Le profil terrain navigue par la barre d'onglets du bas, pas par le menu latéral. */}
          {!isFieldAgent && (
            <button
              onClick={toggleSidebar}
              aria-label={t("nav.openMenu")}
              className="touch-target flex shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-blue-100/60 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <img
            src="/images/toa-logo.webp"
            alt="TOA"
            className="h-6 w-auto shrink-0 lg:hidden"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {needRefresh && (
            <button
              type="button"
              onClick={() => updateServiceWorker(true)}
              className="flex shrink-0 items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-900 hover:bg-blue-100 sm:gap-1.5 sm:px-2.5"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{t("offline.updateAvailable")}</span>
            </button>
          )}
          {showPushPill && (
            <span className="flex shrink-0 items-center gap-1 rounded-full border border-blue-200 bg-blue-50 pl-2 pr-1 py-1 text-xs font-medium text-blue-900 sm:gap-1.5 sm:pl-2.5">
              <button
                type="button"
                title={t("push.banner.message")}
                disabled={isSubscribing}
                onClick={async () => {
                  const ok = await subscribe();
                  setPushPermission(Notification.permission);
                  if (ok || Notification.permission !== "default") setPushDismissed(true);
                }}
                className="flex items-center gap-1 disabled:opacity-50 sm:gap-1.5"
              >
                <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="hidden sm:inline">{t("push.banner.activate")}</span>
              </button>
              <button
                type="button"
                aria-label={t("push.banner.dismiss")}
                onClick={() => setPushDismissed(true)}
                className="touch-target flex items-center justify-center rounded-full p-0.5 text-blue-700/70 hover:bg-blue-100"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </span>
          )}
          {statusMessage && (
            <span
              role="status"
              title={statusMessage}
              className="flex shrink-0 items-center gap-1 rounded-full border border-yellow-200 bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 sm:gap-1.5 sm:px-2.5"
            >
              <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{statusMessage}</span>
            </span>
          )}
          <OfflineSnapshotButton />
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen(!langOpen)}
              aria-label={t("nav.changeLanguage")}
              className="touch-target flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-gray-900 transition-colors hover:bg-blue-100/60 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:border sm:border-blue-100 sm:bg-white sm:gap-2 sm:px-3"
            >
              {currentLang === "mg" ? <FlagMG /> : <FlagFR />}
              <span className="hidden text-sm font-medium uppercase text-gray-900 sm:inline">
                {currentLang}
              </span>
              <ChevronDown
                className={`hidden h-4 w-4 text-gray-500 transition-transform sm:block ${langOpen ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>

            {langOpen && (
              <div className="absolute right-0 z-50 mt-1 w-36 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    i18n.changeLanguage("fr");
                    setLangOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <FlagFR />
                  <span className="font-medium">Français</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    i18n.changeLanguage("mg");
                    setLangOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <FlagMG />
                  <span className="font-medium">Malagasy</span>
                </button>
              </div>
            )}
          </div>

          <UserMenu
            fullName={`${user?.prenom ?? ""} ${user?.nom ?? ""}`.trim()}
            roleLabel={roleLabel}
            onLogoutClick={handleLogoutClick}
          />
        </div>
      </div>

      <Modal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title={t("auth.logoutConfirmTitle")}
      >
        <p className="text-sm text-gray-600">
          {t("auth.logoutConfirmMessage", { count: pendingSyncCount })}
        </p>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setLogoutConfirmOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setLogoutConfirmOpen(false);
              logout();
            }}
          >
            {t("auth.logoutConfirmAction")}
          </Button>
        </ModalFooter>
      </Modal>

      <Modal
        isOpen={logoutBlockedOpen}
        onClose={() => setLogoutBlockedOpen(false)}
        title={t("auth.logoutBlockedTitle")}
      >
        <p className="text-sm text-gray-600">
          {t("auth.logoutBlockedMessage", { count: pendingSyncCount })}
        </p>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setLogoutBlockedOpen(false)}>
            {t("auth.logoutBlockedAction")}
          </Button>
        </ModalFooter>
      </Modal>
    </header>
  );
}

export default TopBar;
