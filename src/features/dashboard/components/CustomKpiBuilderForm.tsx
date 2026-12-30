import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { CustomKpiCreate, CustomKpiOptions } from "@/types/customKpi";

interface CustomKpiBuilderFormProps {
  isOpen: boolean;
  onClose: () => void;
  options: CustomKpiOptions;
  isSubmitting: boolean;
  onSubmit: (data: CustomKpiCreate) => Promise<void>;
}

export function CustomKpiBuilderForm({
  isOpen,
  onClose,
  options,
  isSubmitting,
  onSubmit,
}: CustomKpiBuilderFormProps) {
  const { t } = useTranslation();

  const [label, setLabel] = useState("");
  const [entite, setEntite] = useState(options.entities[0] ?? "");
  const dimensionsForEntite = useMemo(() => options.dimensions[entite] ?? [], [options, entite]);
  const [dimension, setDimension] = useState(dimensionsForEntite[0] ?? "");
  const [metrique, setMetrique] = useState<"count" | "percentage">("count");
  const [statutFiltre, setStatutFiltre] = useState("");
  const statutsForEntite = options.statuts[entite] ?? [];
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
    if (!label.trim() || !entite || !dimension) {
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
      });
      handleClose();
    } catch {
      setError(t("common.error"));
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("dashboard.customKpi.form.title")}>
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
        {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>}
      </div>

      <ModalFooter>
        <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
          {t("dashboard.customKpi.form.cancel")}
        </Button>
        <Button onClick={() => void handleSubmit()} isLoading={isSubmitting}>
          {t("dashboard.customKpi.form.submit")}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

export default CustomKpiBuilderForm;
