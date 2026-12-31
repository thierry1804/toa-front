import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { useCustomKpiOptions, useCustomKpis } from "@/features/dashboard/hooks/useCustomKpis";
import { CustomKpiBuilderForm } from "@/features/dashboard/components/CustomKpiBuilderForm";
import { CustomKpiCard } from "@/features/dashboard/components/CustomKpiCard";
import type { CustomKpiDefinition } from "@/types/customKpi";

export function CustomKpiSection({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation();
  const { data: options } = useCustomKpiOptions(enabled);
  const { definitions, create, update, remove } = useCustomKpis(enabled);
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [editTarget, setEditTarget] = useState<CustomKpiDefinition | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomKpiDefinition | null>(null);

  if (!enabled) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">{t("dashboard.customKpi.title")}</h2>
        <Button
          size="sm"
          onClick={() => {
            setEditTarget(null);
            setFormKey((k) => k + 1);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {t("dashboard.customKpi.create")}
        </Button>
      </div>

      {definitions.length === 0 ? (
        <p className="text-xs text-gray-400">{t("dashboard.customKpi.empty")}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {definitions.map((def) => (
            <CustomKpiCard
              key={def.id}
              definition={def}
              onEdit={(d) => {
                setEditTarget(d);
                setFormKey((k) => k + 1);
                setFormOpen(true);
              }}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {options && (
        <CustomKpiBuilderForm
          key={formKey}
          isOpen={formOpen}
          onClose={() => setFormOpen(false)}
          options={options}
          editing={editTarget}
          isSubmitting={editTarget ? update.isPending : create.isPending}
          onSubmit={async (data) => {
            if (editTarget) {
              await update.mutateAsync({ id: editTarget.id, data });
            } else {
              await create.mutateAsync(data);
            }
          }}
        />
      )}

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t("common.confirm")}
      >
        <p className="text-sm text-gray-600">{t("dashboard.customKpi.deleteConfirm")}</p>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="danger"
            isLoading={remove.isPending}
            onClick={async () => {
              if (deleteTarget) await remove.mutateAsync(deleteTarget.id);
              setDeleteTarget(null);
            }}
          >
            {t("common.delete")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

export default CustomKpiSection;
