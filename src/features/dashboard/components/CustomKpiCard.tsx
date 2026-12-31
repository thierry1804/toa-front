import { useTranslation } from "react-i18next";
import { Pencil, X } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import { useCustomKpiData } from "@/features/dashboard/hooks/useCustomKpis";
import { colorForIndex } from "@/features/dashboard/customKpiPalette";
import type { CustomKpiDefinition } from "@/types/customKpi";

export function CustomKpiCard({
  definition,
  onEdit,
  onDelete,
}: {
  definition: CustomKpiDefinition;
  onEdit: (def: CustomKpiDefinition) => void;
  onDelete: (def: CustomKpiDefinition) => void;
}) {
  const { t } = useTranslation();
  const { data, isLoading } = useCustomKpiData(definition.id);

  const rows = data?.rows ?? [];
  const valueKey = data?.isPct ? "pct" : "count";
  const theme = definition.colorTheme;
  const showLabels = definition.showDataLabels;
  const lineColor = colorForIndex(0, theme);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">{definition.label}</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(definition)}
            aria-label={t("common.edit")}
            className="text-gray-400 hover:text-blue-600"
          >
            <Pencil className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => onDelete(definition)}
            aria-label={t("common.delete")}
            className="text-gray-400 hover:text-red-600"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="py-2 text-xs text-gray-400">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <p className="py-2 text-xs text-gray-400">{t("dashboard.permitsBreakdown.empty")}</p>
      ) : definition.displayType === "bar" ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={rows} margin={{ top: showLabels ? 20 : 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="groupe" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} unit={data?.isPct ? "%" : ""} />
            <Tooltip />
            <Bar dataKey={valueKey} radius={[4, 4, 0, 0]}>
              {showLabels && <LabelList dataKey={valueKey} position="top" fontSize={11} />}
              {rows.map((_, idx) => (
                <Cell key={idx} fill={colorForIndex(idx, theme)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : definition.displayType === "line" ? (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={rows} margin={{ top: showLabels ? 20 : 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="groupe" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} unit={data?.isPct ? "%" : ""} />
            <Tooltip />
            <Line type="monotone" dataKey={valueKey} stroke={lineColor} strokeWidth={2} dot={{ r: 3 }}>
              {showLabels && <LabelList dataKey={valueKey} position="top" fontSize={11} />}
            </Line>
          </LineChart>
        </ResponsiveContainer>
      ) : definition.displayType === "area" ? (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={rows} margin={{ top: showLabels ? 20 : 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="groupe" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} unit={data?.isPct ? "%" : ""} />
            <Tooltip />
            <Area type="monotone" dataKey={valueKey} stroke={lineColor} fill={lineColor} fillOpacity={0.25}>
              {showLabels && <LabelList dataKey={valueKey} position="top" fontSize={11} />}
            </Area>
          </AreaChart>
        </ResponsiveContainer>
      ) : definition.displayType === "pie" || definition.displayType === "donut" ? (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <ResponsiveContainer width={180} height={180}>
            <PieChart>
              <Pie
                data={rows}
                dataKey={valueKey}
                nameKey="groupe"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={definition.displayType === "donut" ? 45 : 32}
                paddingAngle={2}
                label={showLabels ? ({ value }: { value?: number }) => value : undefined}
              >
                {rows.map((_, idx) => (
                  <Cell key={idx} fill={colorForIndex(idx, theme)} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <ul className="space-y-1.5 text-sm">
            {rows.map((r, idx) => (
              <li key={r.groupe} className="flex items-center gap-2">
                <span
                  className="inline-block h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: colorForIndex(idx, theme) }}
                />
                <span className="text-gray-700">{r.groupe}</span>
                <span className="font-semibold text-gray-900">
                  {data?.isPct ? `${r.pct}%` : r.count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500">
              <th className="pb-1 font-medium">{t("dashboard.permitsBreakdown.groupe")}</th>
              <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.count")}</th>
              {data?.isPct && (
                <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.pct")}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.groupe} className="border-t border-gray-100">
                <td className="py-1.5 text-gray-700">
                  <span
                    className="mr-2 inline-block h-2.5 w-2.5 shrink-0 rounded-full align-middle"
                    style={{ backgroundColor: colorForIndex(idx, theme) }}
                  />
                  {r.groupe}
                </td>
                <td className="py-1.5 text-right tabular-nums text-gray-700">{r.count}</td>
                {data?.isPct && (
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
