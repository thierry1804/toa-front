import api from '@/lib/axios'
import { getCollection } from '@/lib/getCollection'
import { openBlobInNewTab, triggerBlobDownload } from '@/lib/downloadBlob'
import { downloadCachedPdf } from '@/lib/downloadPdf'
import { withNewestFirst } from '@/lib/listOrder'
import { withSnapshotFallback } from '@/offline/withSnapshotFallback'
import { snapshotById, snapshotList } from '@/offline/snapshotRead'
import { asHydra } from '@/offline/asHydra'
import { getAllFromSnapshot, hasSnapshot } from '@/offline/snapshotStore'
import { cachedPdfStatus, putCachedDocument, withCachedDocumentBlob } from '@/offline/docCache'
import type { ActivityPlanning, HydraCollection } from '@/types'
import type {
  PlanPrevention,
  PlanPreventionInput,
  RisquePreventionInput,
  RisquePrevention,
  DocumentPrevention,
  KmzImportResult,
  PlanPreventionPdfStatus,
  GeneratePdfResult,
  PlansBySiteResponse,
  ModopImportResult,
} from '@/types/planPrevention'

export const planPreventionApi = {
  list: (params?: Record<string, string | string[]>) =>
    withSnapshotFallback(
      () =>
        getCollection<PlanPrevention>('/api/plans-prevention', withNewestFirst(params)),
      () => snapshotList<PlanPrevention>('plansPrevention', params),
    ),

  getById: (id: string) =>
    withSnapshotFallback(
      () => api.get<PlanPrevention>(`/api/plans-prevention/${id}`).then((r) => r.data),
      () => snapshotById<PlanPrevention>('plansPrevention', id),
    ),

  create: (data: PlanPreventionInput) =>
    api.post<PlanPrevention>('/api/plans-prevention', data).then((r) => r.data),

  update: (id: string, data: Partial<PlanPreventionInput>) =>
    api
      .patch<PlanPrevention>(`/api/plans-prevention/${id}`, data, {
        headers: { 'Content-Type': 'application/merge-patch+json' },
      })
      .then((r) => r.data),

  delete: (id: string): Promise<void> =>
    api.delete(`/api/plans-prevention/${id}`).then(() => undefined),

  soumettre: (id: string) =>
    api.post<PlanPrevention>(`/api/plans-prevention/${id}/soumettre`).then((r) => r.data),

  addRisque: (id: string, data: RisquePreventionInput) =>
    api
      .post<RisquePrevention>(`/api/plans-prevention/${id}/risques`, data)
      .then((r) => r.data),

  updateRisque: (planId: string, risqueId: string, data: RisquePreventionInput) =>
    api
      .patch<RisquePrevention>(`/api/plans-prevention/${planId}/risques/${risqueId}`, data, {
        headers: { 'Content-Type': 'application/merge-patch+json' },
      })
      .then((r) => r.data),

  deleteRisque: (planId: string, risqueId: string) =>
    api.delete(`/api/plans-prevention/${planId}/risques/${risqueId}`),

  listDocuments: (id: string) =>
    api
      .get<HydraCollection<DocumentPrevention>>(`/api/plans-prevention/${id}/documents`)
      .then((r) => r.data),

  uploadDocument: (id: string, type: string, file: File, capturedAt?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    if (capturedAt) formData.append('capturedAt', capturedAt)
    return api
      .post<DocumentPrevention>(`/api/plans-prevention/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(async (r) => {
        const doc = r.data
        await putCachedDocument(
          `/api/plans-prevention/${id}/documents/${doc.id}/download`,
          file,
          file.name,
        ).catch(() => false)
        return doc
      })
  },

  deleteDocument: (planId: string, documentId: string) =>
    api.delete(`/api/plans-prevention/${planId}/documents/${documentId}`).then(() => undefined),

  setDocumentNonApplicable: (planId: string, type: string, nonApplicable: boolean) =>
    api
      .post(`/api/plans-prevention/${planId}/documents/non-applicable`, { type, nonApplicable })
      .then((r) => r.data as DocumentPrevention | undefined),

  consulterDocument: (planId: string, documentId: string) =>
    api
      .post<{ documentId: string; consultedAt: string | null; tousDocumentsConsultes: boolean }>(
        `/api/plans-prevention/${planId}/documents/${documentId}/consulter`,
      )
      .then((r) => r.data),

  examiner: (id: string, commentaire?: string) =>
    api
      .post<PlanPrevention>(`/api/plans-prevention/${id}/examiner`, commentaire ? { commentaire } : {})
      .then((r) => r.data),

  valider: (id: string, commentaire?: string) =>
    api
      .post<PlanPrevention>(`/api/plans-prevention/${id}/valider`, commentaire ? { commentaire } : {})
      .then((r) => r.data),

  refuser: (id: string, commentaire: string) =>
    api
      .post<PlanPrevention>(`/api/plans-prevention/${id}/refuser`, { commentaire })
      .then((r) => r.data),

  resoumettre: (id: string, motifResoumission?: string) =>
    api
      .post<PlanPrevention>(
        `/api/plans-prevention/${id}/resoumettre`,
        motifResoumission ? { motifResoumission } : {},
      )
      .then((r) => r.data),

  importKmz: (id: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<KmzImportResult>(`/api/plans-prevention/${id}/import-kmz`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  deleteSite: (planId: string, siteId: string) =>
    api.delete(`/api/plans-prevention/${planId}/sites/${siteId}`),

  generatePdf: (planId: string) =>
    api
      .post<GeneratePdfResult>(`/api/plans-prevention/${planId}/generate-pdf`)
      .then((r) => r.data),

  getPdfStatus: (planId: string) =>
    withSnapshotFallback(
      () =>
        api
          .get<PlanPreventionPdfStatus>(`/api/plans-prevention/${planId}/pdf/status`)
          .then((r) => r.data),
      () =>
        cachedPdfStatus(`/api/plans-prevention/${planId}/pdf/download`) as Promise<
          PlanPreventionPdfStatus | undefined
        >,
    ),

  getPlansBySite: (codeSite: string): Promise<PlansBySiteResponse> =>
    api
      .get<PlansBySiteResponse>('/api/plans-prevention/by-site', { params: { codeSite } })
      .then((r) => r.data),

  // TODO: Backend must expose GET /api/planifications?disponible=true
  // Filter: planifications owned by connected user AND not linked to any PlanPrevention
  listPlanificationsDisponibles: () =>
    withSnapshotFallback(
      () =>
        api
          .get<HydraCollection<ActivityPlanning>>('/api/planifications', {
            params: { disponible: true },
          })
          .then((r) => r.data),
      async () => {
        if (!(await hasSnapshot())) return undefined
        const items = await getAllFromSnapshot<ActivityPlanning & { createdAt?: string }>(
          'planificationsDisponibles',
        )
        const sorted = [...items].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
        return asHydra(sorted) as HydraCollection<ActivityPlanning>
      },
    ),

  downloadModopAnalyse: async (planId: string, format: 'xlsx' | 'pdf', reference: string): Promise<void> => {
    const r = await api.get(`/api/plans-prevention/${planId}/modop-analyse.${format}`, { responseType: 'blob' })
    triggerBlobDownload(r.data as Blob, `MODOP_${reference}.${format}`)
  },

  downloadModopTemplate: async (): Promise<void> => {
    const r = await api.get('/api/modop/modele.xlsx', { responseType: 'blob' })
    triggerBlobDownload(r.data as Blob, 'modele_mode_operatoire.xlsx')
  },

  importModop: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<ModopImportResult>('/api/modop/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  getDocumentBlob: (planId: string, documentId: string): Promise<Blob> => {
    const url = `/api/plans-prevention/${planId}/documents/${documentId}/download`
    return withCachedDocumentBlob(url, () =>
      api.get(url, { responseType: 'blob' }).then((r) => r.data as Blob),
    )
  },

  viewDocument: async (planId: string, documentId: string): Promise<void> => {
    const blob = await planPreventionApi.getDocumentBlob(planId, documentId)
    openBlobInNewTab(blob)
  },

  downloadDocument: async (planId: string, documentId: string, filename: string): Promise<void> => {
    const blob = await planPreventionApi.getDocumentBlob(planId, documentId)
    triggerBlobDownload(blob, filename)
  },

  downloadPdf: (planId: string): Promise<void> =>
    downloadCachedPdf(`/api/plans-prevention/${planId}/pdf/download`, 'plan_prevention.pdf'),
}

