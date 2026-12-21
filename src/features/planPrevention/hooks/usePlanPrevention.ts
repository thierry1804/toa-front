import { useState, useEffect, useRef } from "react";
import { isOfflineQueued } from "@/offline/offlineError";
import { commitOptimisticPlan, type PlanOfflineAction } from "@/offline/optimisticPlan";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { planPreventionApi } from "@/api/planPreventionApi";
import { PLAN_PREVENTION_KEY } from "@/data/constant/query";
import { useUiStore } from "@/store/ui.store";
import { capturedAtErrorKey } from "@/utils/capturedAt";
import type { ActivityPlanning } from "@/types";
import type {
  PlanPrevention,
  PlanPreventionInput,
  RisquePreventionInput,
  KmzImportResult,
  StatutPlanPreventionPdf,
} from "@/types/planPrevention";
import { formatMissingRowPhotos } from "@/features/planPrevention/utils/missingRowPhotos";

const PDF_POLL_INTERVAL_MS = 2_000;
const PDF_POLL_TIMEOUT_MS = 60_000;

export function usePlanPreventionPdf(
  planId: string,
  opts?: { enabled?: boolean },
) {
  const hookEnabled = opts?.enabled ?? true;
  const addToast = useUiStore((s) => s.addToast);

  const [pdfStatut, setPdfStatut] = useState<StatutPlanPreventionPdf | null>(
    null,
  );
  const [pdfMeta, setPdfMeta] = useState<{
    genereAt?: string;
    tailleFichier?: number;
  } | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPollingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const { data: initialStatus } = useQuery({
    queryKey: [...PLAN_PREVENTION_KEY, planId, "pdf-status"],
    queryFn: () => planPreventionApi.getPdfStatus(planId),
    enabled: !!planId && hookEnabled,
    retry: false,
    staleTime: 30_000,
  });

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    isPollingRef.current = false;
    setIsPolling(false);
  };

  const startPolling = () => {
    if (isPollingRef.current) return;
    isPollingRef.current = true;
    setIsPolling(true);

    timeoutRef.current = setTimeout(() => {
      stopPolling();
      setPdfStatut("ERREUR");
      setPollError("Génération trop longue, réessayez");
      addToast({ message: "Génération trop longue, réessayez", type: "error" });
    }, PDF_POLL_TIMEOUT_MS);

    pollingRef.current = setInterval(() => {
      void (async () => {
        try {
          const status = await planPreventionApi.getPdfStatus(planId);
          setPdfStatut(status.statut);
          if (status.genereAt) {
            setPdfMeta({
              genereAt: status.genereAt ?? undefined,
              tailleFichier: status.tailleFichier ?? undefined,
            });
          }
          if (status.statut === "GENERE") {
            stopPolling();
            addToast({ message: "PDF généré avec succès", type: "success" });
          } else if (status.statut === "ERREUR") {
            stopPolling();
            setPollError("Erreur lors de la génération du PDF");
            addToast({
              message: "Erreur lors de la génération du PDF",
              type: "error",
            });
          }
        } catch {
          // silent — keep polling
        }
      })();
    }, PDF_POLL_INTERVAL_MS);
  };

  useEffect(() => {
    if (!initialStatus || isPollingRef.current) return;
    setPdfStatut(initialStatus.statut);
    if (initialStatus.genereAt) {
      setPdfMeta({
        genereAt: initialStatus.genereAt ?? undefined,
        tailleFichier: initialStatus.tailleFichier ?? undefined,
      });
    }
    if (initialStatus.statut === "EN_COURS") {
      startPolling();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStatus]);

  const generatePdf = async () => {
    setPdfStatut("EN_COURS");
    setPollError(null);
    try {
      await planPreventionApi.generatePdf(planId);
      startPolling();
    } catch {
      setPdfStatut("ERREUR");
      setPollError("Erreur lors de la génération du PDF");
      addToast({
        message: "Erreur lors de la génération du PDF",
        type: "error",
      });
    }
  };

  const downloadPdf = async () => {
    try {
      await planPreventionApi.downloadPdf(planId);
    } catch {
      addToast({
        message: "Erreur lors du téléchargement du PDF",
        type: "error",
      });
    }
  };

  return { pdfStatut, isPolling, pdfMeta, pollError, generatePdf, downloadPdf };
}

function throwIfMissingRowPhotos(
  detail: string,
  addToast: (toast: { message: string; type: "error" }) => void,
): void {
  const lines = formatMissingRowPhotos(detail);
  if (lines === null) return;
  addToast({ message: `Photo manquante - ${lines}`, type: "error" });
  throw new Error("photos_lignes_manquantes");
}

function parseMissingDocuments(errorMessage: string): string[] {
  const match = errorMessage.match(/documents_manquants:\s*(.+)/);
  if (!match) return [];
  return match[1].split(",").map((s) => s.trim());
}

export function usePlanificationsDisponibles(opts?: { enabled?: boolean }) {
  return useQuery<{ member: ActivityPlanning[] }, Error, ActivityPlanning[]>({
    queryKey: [...PLAN_PREVENTION_KEY, "planifications-disponibles"],
    queryFn: () => planPreventionApi.listPlanificationsDisponibles(),
    select: (data) => data.member,
    enabled: opts?.enabled ?? true,
  });
}

export function usePlanPreventionCollection(
  params?: Record<string, string>,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...PLAN_PREVENTION_KEY, params],
    queryFn: () => planPreventionApi.list(params),
    enabled: options?.enabled ?? true,
  })
}

export function usePlanPreventions(
  params?: Record<string, string>,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...PLAN_PREVENTION_KEY, params],
    queryFn: () => planPreventionApi.list(params),
    select: (data) => data.member,
    enabled: options?.enabled ?? true,
  });
}

const PAGE_SIZE = 10

export function usePlanPreventionList(page: number, filters?: Record<string, string | string[]>) {
  const params: Record<string, string | string[]> = {
    ...filters,
    page: String(page),
    itemsPerPage: String(PAGE_SIZE),
  }
  return useQuery({
    queryKey: [...PLAN_PREVENTION_KEY, 'list', page, filters],
    queryFn: () => planPreventionApi.list(params),
  })
}

export { PAGE_SIZE as PLAN_PREVENTION_PAGE_SIZE }

export function usePlanPreventionDetail(id: string) {
  return useQuery({
    queryKey: [...PLAN_PREVENTION_KEY, id],
    queryFn: () => planPreventionApi.getById(id),
    enabled: !!id,
    // Toujours revalider à l'ouverture : le statut et les consultations dépendent d'autres utilisateurs.
    staleTime: 0,
  });
}

export function useConsulterDocument(planId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (documentId: string) => {
      try {
        return await planPreventionApi.consulterDocument(planId, documentId);
      } catch (err) {
        if (!isOfflineQueued(err)) throw err;
        // Hors-ligne : la consultation est en file ; on la reflète localement pour débloquer Examiner/Valider (R-11).
        const plan = await commitOptimisticPlan(queryClient, planId, { type: "consulter", documentId });
        return {
          documentId,
          consultedAt: plan?.documents.find((d) => d.id === documentId)?.consultedAt ?? null,
          tousDocumentsConsultes: plan?.tousDocumentsConsultes ?? false,
        };
      }
    },
    onSuccess: (result) => {
      // Retour immédiat à l'écran ; le refetch ci-dessous rend ensuite l'état serveur autoritaire.
      queryClient.setQueryData<PlanPrevention | undefined>([...PLAN_PREVENTION_KEY, planId], (plan) =>
        plan
          ? {
              ...plan,
              tousDocumentsConsultes: result.tousDocumentsConsultes,
              documents: plan.documents?.map((doc) =>
                doc.id === result.documentId ? { ...doc, consultedAt: result.consultedAt } : doc,
              ),
            }
          : plan,
      );
      queryClient.invalidateQueries({ queryKey: [...PLAN_PREVENTION_KEY, planId] });
    },
  });
}

/**
 * Exécute l'appel ; s'il est mis en file hors-ligne, applique son effet localement et renvoie le plan marqué
 * `pendingSync` (au lieu d'une erreur alors que l'action est bien sauvegardée).
 */
async function runOrQueue(
  queryClient: ReturnType<typeof useQueryClient>,
  planId: string,
  action: PlanOfflineAction,
  call: () => Promise<PlanPrevention>,
): Promise<PlanPrevention> {
  try {
    return await call();
  } catch (err) {
    if (!isOfflineQueued(err)) throw err;
    const plan = await commitOptimisticPlan(queryClient, planId, action);
    if (!plan) throw err;
    return plan;
  }
}

export function usePlanPrevention() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const { t } = useTranslation();
  const [missingDocuments, setMissingDocuments] = useState<string[]>([]);

  const createMutation = useMutation({
    mutationFn: (data: PlanPreventionInput) => planPreventionApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la création du plan",
        type: "error",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<PlanPreventionInput>;
    }) => planPreventionApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la mise à jour du plan",
        type: "error",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => planPreventionApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      addToast({ message: t('planPrevention.list.deleteModal.success'), type: 'success' });
    },
    onError: (error: unknown) => {
      if (isOfflineQueued(error)) return;
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 403) {
        addToast({ message: t('planPrevention.list.deleteModal.forbidden'), type: 'error' });
        return;
      }
      if (status === 409) {
        addToast({ message: t('planPrevention.list.deleteModal.conflict'), type: 'error' });
        return;
      }
      addToast({ message: t('planPrevention.list.deleteModal.error'), type: 'error' });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: ({
      id,
      type,
      file,
      capturedAt,
    }: {
      id: string;
      type: string;
      file: File;
      capturedAt?: string;
    }) => planPreventionApi.uploadDocument(id, type, file, capturedAt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      addToast({ message: "Document téléversé avec succès", type: "success" });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      const capturedAtKey = capturedAtErrorKey(error);
      addToast({
        message: capturedAtKey
          ? t(capturedAtKey)
          : "Erreur lors du téléversement du document",
        type: "error",
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: ({ id, documentId }: { id: string; documentId: string }) =>
      planPreventionApi.deleteDocument(id, documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la suppression du document",
        type: "error",
      });
    },
  });

  const nonApplicableMutation = useMutation({
    mutationFn: ({
      id,
      type,
      nonApplicable,
    }: {
      id: string;
      type: string;
      nonApplicable: boolean;
    }) => planPreventionApi.setDocumentNonApplicable(id, type, nonApplicable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la mise à jour du document",
        type: "error",
      });
    },
  });

  const importKmzMutation = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      planPreventionApi.importKmz(id, file),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      addToast({
        message: `Import KMZ réussi - ${result.sitesImportes} site(s) importé(s)`,
        type: "success",
      });
    },
  });

  const deleteSiteMutation = useMutation({
    mutationFn: ({ planId, siteId }: { planId: string; siteId: string }) =>
      planPreventionApi.deleteSite(planId, siteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la suppression du site",
        type: "error",
      });
    },
  });

  const soumettresMutation = useMutation({
    mutationFn: (id: string) =>
      runOrQueue(queryClient, id, { type: "soumettre" }, () => planPreventionApi.soumettre(id)),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      setMissingDocuments([]);
      addToast(
        plan.pendingSync
          ? { message: t("offline.queued"), type: "info" }
          : { message: "Plan soumis avec succès", type: "success" },
      );
    },
  });

  const examinerMutation = useMutation({
    mutationFn: ({ id, commentaire }: { id: string; commentaire?: string }) =>
      runOrQueue(queryClient, id, { type: "examiner" }, () => planPreventionApi.examiner(id, commentaire)),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      addToast(
        plan.pendingSync
          ? { message: t("offline.queued"), type: "info" }
          : { message: "Plan examiné avec succès", type: "success" },
      );
    },
  });

  const validerMutation = useMutation({
    mutationFn: ({ id, commentaire }: { id: string; commentaire?: string }) =>
      runOrQueue(queryClient, id, { type: "valider" }, () => planPreventionApi.valider(id, commentaire)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
  });

  const refuserMutation = useMutation({
    mutationFn: ({ id, commentaire }: { id: string; commentaire: string }) =>
      runOrQueue(queryClient, id, { type: "refuser" }, () => planPreventionApi.refuser(id, commentaire)),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      addToast(
        plan.pendingSync
          ? { message: t("offline.queued"), type: "info" }
          : { message: t("planPrevention.toast.refused"), type: "success" },
      );
    },
  });

  const resoumettresMutation = useMutation({
    mutationFn: ({ id, motif }: { id: string; motif?: string }) =>
      runOrQueue(queryClient, id, { type: "resoumettre" }, () => planPreventionApi.resoumettre(id, motif)),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
      setMissingDocuments([]);
      addToast(
        plan.pendingSync
          ? { message: t("offline.queued"), type: "info" }
          : { message: "Plan resoumis - équipe HSE notifiée", type: "success" },
      );
    },
  });

  const addRisqueMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: RisquePreventionInput }) =>
      planPreventionApi.addRisque(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({ message: "Erreur lors de l'ajout du risque", type: "error" });
    },
  });

  const updateRisqueMutation = useMutation({
    mutationFn: ({
      planId,
      risqueId,
      data,
    }: {
      planId: string;
      risqueId: string;
      data: RisquePreventionInput;
    }) => planPreventionApi.updateRisque(planId, risqueId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la mise à jour du risque",
        type: "error",
      });
    },
  });

  const deleteRisqueMutation = useMutation({
    mutationFn: ({ planId, risqueId }: { planId: string; risqueId: string }) =>
      planPreventionApi.deleteRisque(planId, risqueId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAN_PREVENTION_KEY });
    },
    onError: (error) => { if (isOfflineQueued(error)) return
      addToast({
        message: "Erreur lors de la suppression du risque",
        type: "error",
      });
    },
  });

  const createPlan = async (data: PlanPreventionInput) => {
    return createMutation.mutateAsync(data);
  };

  const updatePlan = async (id: string, data: Partial<PlanPreventionInput>) => {
    return updateMutation.mutateAsync({ id, data });
  };

  const uploadDocument = async (
    id: string,
    type: string,
    file: File,
    capturedAt?: string,
  ) => {
    return uploadMutation.mutateAsync({ id, type, file, capturedAt });
  };

  const deleteDocument = async (id: string, documentId: string) => {
    return deleteDocumentMutation.mutateAsync({ id, documentId });
  };

  const setDocumentNonApplicable = async (
    id: string,
    type: string,
    nonApplicable: boolean,
  ) => {
    return nonApplicableMutation.mutateAsync({ id, type, nonApplicable });
  };

  const importKmz = async (
    id: string,
    file: File,
  ): Promise<KmzImportResult> => {
    try {
      return await importKmzMutation.mutateAsync({ id, file });
    } catch (err: unknown) {
      if (isOfflineQueued(err)) throw err;
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      if (detail.includes("Format KMZ")) {
        addToast({ message: "Format KMZ requis", type: "error" });
      } else {
        addToast({ message: "Erreur lors de l'import KMZ", type: "error" });
      }
      throw err;
    }
  };

  const deleteSite = async (planId: string, siteId: string) => {
    return deleteSiteMutation.mutateAsync({ planId, siteId });
  };

  const soumettrePlan = async (id: string) => {
    try {
      return await soumettresMutation.mutateAsync(id);
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      if (detail.includes("risque_apn_api_obligatoire")) {
        addToast({
          message: t("planPrevention.toast.risqueApnApiObligatoire"),
          type: "error",
        });
        throw err;
      }
      throwIfMissingRowPhotos(detail, addToast);
      const missing = parseMissingDocuments(detail);
      setMissingDocuments(missing);
      if (missing.length > 0) {
        addToast({
          message: `Documents manquants : ${missing.join(", ")}`,
          type: "error",
        });
      } else {
        addToast({
          message: "Erreur lors de la soumission du plan",
          type: "error",
        });
      }
      throw err;
    }
  };

  const examinerPlan = async (
    id: string,
    commentaire?: string,
  ): Promise<void> => {
    try {
      await examinerMutation.mutateAsync({ id, commentaire });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      if (detail.includes("Statut invalide")) {
        throw new Error("Statut invalide pour examen");
      }
      if (detail.includes("documents_non_consultes")) {
        addToast({ message: t("planPrevention.toast.documentsNonConsultes"), type: "error" });
        throw err;
      }
      addToast({ message: "Erreur lors de l'examen du plan", type: "error" });
      throw err;
    }
  };

  const validerPlan = async (
    id: string,
    commentaire?: string,
  ): Promise<PlanPrevention> => {
    try {
      return await validerMutation.mutateAsync({ id, commentaire });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      if (detail.includes("Plan non examiné")) {
        throw new Error("Plan non examiné par Chef de Projet");
      }
      if (detail.includes("documents_non_consultes")) {
        addToast({ message: t("planPrevention.toast.documentsNonConsultes"), type: "error" });
        throw err;
      }
      if (detail.includes("documents_manquants")) {
        const missing = parseMissingDocuments(detail);
        throw Object.assign(new Error("documents_manquants"), {
          missingDocuments: missing,
        });
      }
      addToast({
        message: t("planPrevention.toast.errorValidate"),
        type: "error",
      });
      throw err;
    }
  };

  const resoumettreplan = async (
    id: string,
    motif?: string,
  ): Promise<PlanPrevention> => {
    try {
      return await resoumettresMutation.mutateAsync({ id, motif });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      throwIfMissingRowPhotos(detail, addToast);
      if (detail.includes("documents_manquants")) {
        const missing = parseMissingDocuments(detail);
        setMissingDocuments(missing);
        addToast({
          message: `Documents manquants : ${missing.join(", ")}`,
          type: "error",
        });
        throw Object.assign(new Error("documents_manquants"), {
          missingDocuments: missing,
        });
      }
      if (detail.includes("risque_apn_api_obligatoire")) {
        addToast({
          message: t("planPrevention.toast.risqueApnApiObligatoire"),
          type: "error",
        });
        throw err;
      }
      if (
        detail.includes("statut_not_brouillon") ||
        detail.includes("no_previous_refus")
      ) {
        addToast({
          message: "Ce plan ne peut pas être resoumis",
          type: "error",
        });
      } else {
        addToast({
          message: "Erreur lors de la resoumission du plan",
          type: "error",
        });
      }
      throw err;
    }
  };

  const refuserPlan = async (
    id: string,
    commentaire: string,
  ): Promise<void> => {
    try {
      await refuserMutation.mutateAsync({ id, commentaire });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? "";
      if (detail.includes("Plan non examiné")) {
        throw new Error("Plan non examiné");
      }
      if (detail.includes("Commentaire obligatoire")) {
        throw new Error("Commentaire obligatoire en cas de refus");
      }
      if (detail.includes("documents_non_consultes")) {
        addToast({ message: t("planPrevention.toast.documentsNonConsultes"), type: "error" });
        throw err;
      }
      addToast({
        message: t("planPrevention.toast.errorRefuse"),
        type: "error",
      });
      throw err;
    }
  };

  const addRisque = async (id: string, data: RisquePreventionInput) => {
    return addRisqueMutation.mutateAsync({ id, data });
  };

  const updateRisque = async (
    planId: string,
    risqueId: string,
    data: RisquePreventionInput,
  ) => {
    return updateRisqueMutation.mutateAsync({ planId, risqueId, data });
  };

  const deleteRisque = async (planId: string, risqueId: string) => {
    return deleteRisqueMutation.mutateAsync({ planId, risqueId });
  };

  const deletePlan = async (id: string): Promise<void> => {
    await deleteMutation.mutateAsync(id);
  };

  return {
    createPlan,
    updatePlan,
    deletePlan,
    uploadDocument,
    deleteDocument,
    setDocumentNonApplicable,
    importKmz,
    deleteSite,
    soumettrePlan,
    resoumettreplan,
    examinerPlan,
    validerPlan,
    refuserPlan,
    addRisque,
    updateRisque,
    deleteRisque,
    missingDocuments,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isUploading: uploadMutation.isPending,
    isImportingKmz: importKmzMutation.isPending,
    isSubmitting: soumettresMutation.isPending,
    isResoumetting: resoumettresMutation.isPending,
    isExamining: examinerMutation.isPending,
    isValidating: validerMutation.isPending,
    isRefusing: refuserMutation.isPending,
    isUpdatingRisque: updateRisqueMutation.isPending,
    isDeletingRisque: deleteRisqueMutation.isPending,
    isDeletingSite: deleteSiteMutation.isPending,
  };
}
