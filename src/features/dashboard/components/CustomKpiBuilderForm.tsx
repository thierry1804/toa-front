import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Table2, BarChart2, PieChart } from "lucide-react";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { CustomKpiCreate, CustomKpiDefinition, CustomKpiDisplayType, CustomKpiOptions } from "@/types/customKpi";

const DISPLAY_TYPE_ICONS: Record<CustomKpiDisplayType, React.ElementType> = {
  table: Table2,
  bar: BarChart2,
  pie: PieChart,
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
  const displayTypes = options.displayTypes.length > 0 ? options.displayTypes : (["table", "bar", "pie"] as const);
  const [displayType, setDisplayType] = useState<CustomKpiDisplayType>(editing?.displayType ?? displayTypes[0]);
  const [error, setError] = useState<string | null>(null);

  function handleEntiteChange(value: string) {
    setEntite(value);
    setDimension(options.dimensions[value]?.[0] ?? "");
    setStatutFiltre("");
  }

  function handleClose() {
    if (isSubmitting) return;
    setLabel("");
    setError(null);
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
    try {
      await onSubmit({
        label: label.trim(),
        entite,
        dimension,
        metrique,
        statutFiltre: statutFiltre || null,
        displayType,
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
