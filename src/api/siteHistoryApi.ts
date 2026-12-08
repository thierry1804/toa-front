import api from '@/lib/axios'
import type { TypePermit } from '@/types/permitTravail'

export type EtatTravaux = 'planifie' | 'en_cours' | 'cloture' | 'annule' | 'stand_by' | 'brouillon'

export interface SiteWork {
  planificationId: number | null
  projet: string | null
  prestataire: string | null
  dateDebut: string | null
  dateFin: string | null
  etat: EtatTravaux
  permis: { id: string; reference: string; type: TypePermit; statut: string }[]
}

export interface SiteHistory {
  sites: { codeSite: string; nomSite: string; travaux: SiteWork[] }[]
  tronque: boolean
}

export const siteHistoryApi = {
  search: (q: string) => api.get<SiteHistory>('/api/historique-sites', { params: { q } }).then((r) => r.data),
}
