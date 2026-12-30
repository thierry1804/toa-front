import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { useCustomKpiData } from "@/features/dashboard/hooks/useCustomKpis";
import type { CustomKpiDefinition } from "@/types/customKpi";

export function CustomKpiCard({
  definition,
  onDelete,
}: {
  definition: CustomKpiDefinition;
  onDelete: (def: CustomKpiDefinition) => void;
}) {
  const { t } = useTranslation();
  const { data, isLoading } = useCustomKpiData(definition.id);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">{definition.label}</h3>
        <button
          type="button"
          onClick={() => onDelete(definition)}
          aria-label={t("common.delete")}
          className="text-gray-400 hover:text-red-600"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {isLoading ? (
        <p className="py-2 text-xs text-gray-400">{t("common.loading")}</p>
      ) : !data || data.rows.length === 0 ? (
        <p className="py-2 text-xs text-gray-400">{t("dashboard.permitsBreakdown.empty")}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500">
              <th className="pb-1 font-medium">{t("dashboard.permitsBreakdown.groupe")}</th>
              <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.count")}</th>
              {data.isPct && (
                <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.pct")}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.groupe} className="border-t border-gray-100">
                <td className="py-1.5 text-gray-700">{r.groupe}</td>
                <td className="py-1.5 text-right tabular-nums text-gray-700">{r.count}</td>
                {data.isPct && (
                  <td className="py-1.5 text-right tabular-nums text-gray-500">{r.pct}%</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CustomKpiCard;
