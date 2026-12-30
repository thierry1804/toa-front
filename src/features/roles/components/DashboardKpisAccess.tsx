import { useTranslation } from "react-i18next";
import {
  DASHBOARD_KPIS_ROLES,
  useDashboardKpisPermission,
} from "@/features/roles/hooks/useDashboardKpisPermission";

const ROLE_LABEL_KEY: Record<string, string> = {
  ROLE_ADMIN: "roles.admin",
  ROLE_HSE: "roles.hse",
  ROLE_CHEF_PROJET: "roles.chef_projet",
};

export function DashboardKpisAccess() {
  const { t } = useTranslation();
  const { grantedByRole, isLoading, isToggling, toggle } = useDashboardKpisPermission();

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900">
        {t("roles.management.kpisAccess.title")}
      </h3>
      <p className="mt-1 text-xs text-gray-500">
        {t("roles.management.kpisAccess.description")}
      </p>

      <ul className="mt-3 divide-y divide-gray-100 rounded-lg border border-gray-200">
        {DASHBOARD_KPIS_ROLES.map((roleName) => {
          const granted = grantedByRole.has(roleName);
          return (
            <li key={roleName} className="flex items-center justify-between px-3 py-2.5">
              <span className="text-sm text-gray-700">{t(ROLE_LABEL_KEY[roleName])}</span>
              <button
                type="button"
                role="switch"
                aria-checked={granted}
                disabled={isLoading || isToggling}
                onClick={() => toggle(roleName)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  granted ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    granted ? "translate-x-[18px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default DashboardKpisAccess;
