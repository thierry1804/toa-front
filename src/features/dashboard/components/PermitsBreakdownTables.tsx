import { useTranslation } from "react-i18next";
import type { PermitsBreakdownRow } from "@/types/dashboard";

function BreakdownTable({
  rows,
  groupLabelKey,
}: {
  rows: PermitsBreakdownRow[];
  groupLabelKey?: (groupe: string) => string;
}) {
  const { t } = useTranslation();

  if (rows.length === 0) {
    return (
      <p className="py-2 text-xs text-gray-400">
        {t("dashboard.permitsBreakdown.empty")}
      </p>
    );
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-gray-500">
          <th className="pb-1 font-medium">{t("dashboard.permitsBreakdown.groupe")}</th>
          <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.count")}</th>
          <th className="pb-1 text-right font-medium">{t("dashboard.permitsBreakdown.pct")}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.groupe} className="border-t border-gray-100">
            <td className="py-1.5 text-gray-700">
              {groupLabelKey ? groupLabelKey(r.groupe) : r.groupe}
            </td>
            <td className="py-1.5 text-right tabular-nums text-gray-700">{r.count}</td>
            <td className="py-1.5 text-right tabular-nums text-gray-500">{r.pct}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PermitsBreakdownTables({
  parProcessus,
  parEntreprise,
}: {
  parProcessus: { crees: PermitsBreakdownRow[]; clotures: PermitsBreakdownRow[] };
  parEntreprise: { crees: PermitsBreakdownRow[]; clotures: PermitsBreakdownRow[] };
}) {
  const { t } = useTranslation();
  const processusLabel = (groupe: string) =>
    t(`permitTravail.processus.${groupe}`, { defaultValue: groupe });

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-900">
        {t("dashboard.permitsBreakdown.title")}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {t("dashboard.permitsBreakdown.crees")} — {t("dashboard.permitsBreakdown.parProcessus")}
          </h3>
          <BreakdownTable rows={parProcessus.crees} groupLabelKey={processusLabel} />
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {t("dashboard.permitsBreakdown.crees")} — {t("dashboard.permitsBreakdown.parEntreprise")}
          </h3>
          <BreakdownTable rows={parEntreprise.crees} />
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {t("dashboard.permitsBreakdown.clotures")} — {t("dashboard.permitsBreakdown.parProcessus")}
          </h3>
          <BreakdownTable rows={parProcessus.clotures} groupLabelKey={processusLabel} />
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {t("dashboard.permitsBreakdown.clotures")} — {t("dashboard.permitsBreakdown.parEntreprise")}
          </h3>
          <BreakdownTable rows={parEntreprise.clotures} />
        </div>
      </div>
    </div>
  );
}
