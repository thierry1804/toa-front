import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Table2, BarChart2, PieChart, LineChart, AreaChart, Donut } from "lucide-react";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { colorForIndex } from "@/features/dashboard/customKpiPalette";
import type {
  CustomKpiColorTheme,
  CustomKpiCreate,
  CustomKpiDefinition,
  CustomKpiDisplayType,
  CustomKpiOptions,
  CustomKpiSortOrder,
} from "@/types/customKpi";

const DISPLAY_TYPE_ICONS: Record<CustomKpiDisplayType, React.ElementType> = {
  table: Table2,
  bar: BarChart2,
  pie: PieChart,
  line: LineChart,
  area: AreaChart,
  donut: Donut,
};

interface CustomKpiBuilderFormProps {
  isOpen: boolean;
  onClose: () => void;
  options: CustomKpiOptions;
  isSubmitting: boolean;
  onSubmit: (data: CustomKpiCreate) => Promise<void>;
  /** When set, the form prefills from this definition and submits an edit instead of a creation. */
  editing?: CustomKpiDefinition | null;
}

export function CustomKpiBuilderForm({
  isOpen,
  onClose,
  options,
  isSubmitting,
  onSubmit,
  editing = null,
}: CustomKpiBuilderFormProps) {
  const { t } = useTranslation();

  const [label, setLabel] = useState(editing?.label ?? "");
  const [entite, setEntite] = useState(editing?.entite ?? options.entities[0] ?? "");
  const dimensionsForEntite = useMemo(() => options.dimensions[entite] ?? [], [options, entite]);
  const [dimension, setDimension] = useState(editing?.dimension ?? dimensionsForEntite[0] ?? "");
  const [metrique, setMetrique] = useState<"count" | "percentage">(editing?.metrique ?? "count");
  const [statutFiltre, setStatutFiltre] = useState(editing?.statutFiltre ?? "");
  const statutsForEntite = options.statuts[entite] ?? [];
  const displayTypes =
    options.displayTypes.length > 0
      ? options.displayTypes
      : (["table", "bar", "pie", "line", "area", "donut"] as const);
  const [displayType, setDisplayType] = useState<CustomKpiDisplayType>(editing?.displayType ?? displayTypes[0]);
  const sortOrders = options.sortOrders.length > 0 ? options.sortOrders : (["valueDesc", "valueAsc", "labelAsc"] as const);
  const [sortOrder, setSortOrder] = useState<CustomKpiSortOrder>(editing?.sortOrder ?? "valueDesc");
  const [topN, setTopN] = useState<string>(editing?.topN != null ? String(editing.topN) : "");
  const colorThemes =
    options.colorThemes.length > 0
      ? options.colorThemes
      : (["default", "ocean", "sunset", "forest", "mono"] as const);
  const [colorTheme, setColorTheme] = useState<CustomKpiColorTheme>(editing?.colorTheme ?? "default");
  const [showDataLabels, setShowDataLabels] = useState(editing?.showDataLabels ?? false);
  const [error, setError] = useState<string | null>(null);

  function handleEntiteChange(value: string) {
    setEntite(value);
    setDimension(options.dimensions[value]?.[0] ?? "");
    setStatutFiltre("");
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  async function handleSubmit() {
    setError(null);
    if (!label.trim()) {
      setError(t("dashboard.customKpi.form.labelRequired"));
      return;
    }
    if (!entite || !dimension) {
      setError(t("common.error"));
      return;
    }
    const parsedTopN = topN.trim() === "" ? null : Number(topN);
    if (parsedTopN !== null && (!Number.isInteger(parsedTopN) || parsedTopN < 1 || parsedTopN > 50)) {
      setError(t("dashboard.customKpi.form.topNInvalid"));
      return;
    }
    try {
      await onSubmit({
        label: label.trim(),
        entite,
        dimension,
        metrique,
        statutFiltre: statutFiltre || null,
        displayType,
        sortOrder,
        topN: parsedTopN,
        colorTheme,
        showDataLabels,
      });
      handleClose();
    } catch (err) {
      const code =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
          : undefined;
      setError(
        code
          ? t(`dashboard.customKpi.errors.${code}`, { defaultValue: t("common.error") })
          : t("common.error"),
      );
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={editing ? t("dashboard.customKpi.form.titleEdit") : t("dashboard.customKpi.form.title")}
    >
      <div className="space-y-4">
        <Input
          label={t("dashboard.customKpi.form.label")}
          placeholder={t("dashboard.customKpi.form.labelPlaceholder")}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          disabled={isSubmitting}
          required
        />
        <Select
          label={t("dashboard.customKpi.form.entite")}
          value={entite}
          onChange={(e) => handleEntiteChange(e.target.value)}
          disabled={isSubmitting}
          options={options.entities.map((e) => ({
            value: e,
            label: t(`dashboard.customKpi.entities.${e}`, { defaultValue: e }),
          }))}
        />
        <Select
          label={t("dashboard.customKpi.form.dimension")}
          value={dimension}
          onChange={(e) => setDimension(e.target.value)}
          disabled={isSubmitting}
          options={dimensionsForEntite.map((d) => ({
            value: d,
            label: t(`dashboard.customKpi.dimensions.${d}`, { defaultValue: d }),
          }))}
        />
        <Select
          label={t("dashboard.customKpi.form.metrique")}
          value={metrique}
          onChange={(e) => setMetrique(e.target.value as "count" | "percentage")}
          disabled={isSubmitting}
          options={[
            { value: "count", label: t("dashboard.customKpi.form.metriqueCount") },
            { value: "percentage", label: t("dashboard.customKpi.form.metriquePercentage") },
          ]}
        />
        <Select
          label={t("dashboard.customKpi.form.statutFiltre")}
          value={statutFiltre}
          onChange={(e) => setStatutFiltre(e.target.value)}
          disabled={isSubmitting}
          options={[
            { value: "", label: t("dashboard.customKpi.form.statutFiltreNone") },
            ...statutsForEntite.map((s) => ({ value: s, label: s })),
          ]}
        />
        <div>
          <span className="mb-1 block text-sm font-medium text-gray-700">
            {t("dashboard.customKpi.form.displayType")}
          </span>
          <div role="radiogroup" className="flex gap-2">
            {displayTypes.map((dt) => {
              const Icon = DISPLAY_TYPE_ICONS[dt];
              const active = displayType === dt;
              return (
                <button
                  key={dt}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={isSubmitting}
                  onClick={() => setDisplayType(dt)}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-lg border px-3 py-2 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {t(`dashboard.customKpi.displayTypes.${dt}`, { defaultValue: dt })}
                </button>
              );
            })}
          </div>
        </div>
        <Select
          label={t("dashboard.customKpi.form.sortOrder")}
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as CustomKpiSortOrder)}
          disabled={isSubmitting}
          options={sortOrders.map((s) => ({
            value: s,
            label: t(`dashboard.customKpi.sortOrders.${s}`, { defaultValue: s }),
          }))}
        />
        <Input
          label={t("dashboard.customKpi.form.topN")}
          type="number"
          min={1}
          max={50}
          placeholder={t("dashboard.customKpi.form.topNPlaceholder")}
          value={topN}
          onChange={(e) => setTopN(e.target.value)}
          disabled={isSubmitting}
        />
        <div>
          <span className="mb-1 block text-sm font-medium text-gray-700">
            {t("dashboard.customKpi.form.colorTheme")}
          </span>
          <div className="flex gap-2">
            {colorThemes.map((theme) => {
              const active = colorTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setColorTheme(theme)}
                  aria-pressed={active}
                  title={t(`dashboard.customKpi.colorThemes.${theme}`, { defaultValue: theme })}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-lg border px-2 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex gap-0.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: colorForIndex(i, theme) }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-gray-600">
                    {t(`dashboard.customKpi.colorThemes.${theme}`, { defaultValue: theme })}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={showDataLabels}
            disabled={isSubmitting}
            onChange={(e) => setShowDataLabels(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          {t("dashboard.customKpi.form.showDataLabels")}
        </label>
        {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
      </div>

      <ModalFooter>
        <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
          {t("dashboard.customKpi.form.cancel")}
        </Button>
        <Button onClick={() => void handleSubmit()} isLoading={isSubmitting}>
          {editing ? t("dashboard.customKpi.form.submitEdit") : t("dashboard.customKpi.form.submit")}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

export default CustomKpiBuilderForm;
