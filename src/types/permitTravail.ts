import type { InstallationRow } from './planPrevention'

export type ProcessusPermit = 'NOUVEAU_SITE' | 'MAINTENANCE' | 'RENOUVELLEMENT'
export type TypePermit = 'GENERAL' | 'ELECTRIQUE' | 'HAUTEUR'
export type StatutPermitTravail = 'BROUILLON' | 'SOUMIS' | 'EN_COURS' | 'VALIDE' | 'REJETE' | 'VALIDE_HSE' | 'REFUSE_HSE' | 'CLOTURE' | 'PV_VALIDE' | 'PV_REFUSE'
export type TypeCloturePerm = 'MANUELLE' | 'AUTOMATIQUE'
export type DecisionCdpPv = 'VALIDE' | 'REFUSE'
export type StatutPvReceptionPdf = 'EN_COURS' | 'GENERE' | 'ERREUR'

export type ActionPermitTravailLog = 'CONSULTE' | 'DOCUMENT_TELECHARGE' | 'STATUT_CHANGE' | 'PDF_GENERE'

/** Une entrée du formulaire des dangers (champs répéteurs) d'un permis. */
export interface DangerEntry {
  dangers: string
  evaluationPreliminaire: 'rouge' | 'jaune' | 'vert' | ''
  moyensMaitrise: string
  evaluationFinale: 'rouge' | 'jaune' | 'vert' | ''
}

export interface PermitTravailLog {
  id: string
  action: ActionPermitTravailLog
  declenchePar: { id: number; email: string; name: string; firstname?: string } | null
  codeSite: string
  typePermis: TypePermit
  metadata: Record<string, string> | null
  createdAt: string
}

export interface PermitTravailSuiviData {
  totalPermis: number
  parStatut: Partial<Record<StatutPermitTravail, number>>
  parType: Partial<Record<TypePermit, number>>
  parSite: Record<string, number>
  expirantSous7j: PermitTravail[]
  logsRecents: PermitTravailLog[]
}

export interface PermitTravailStatsJournalieresData {
  nbConsultations: number
  nbChangementsStatut: number
  nbTelechargements: number
  permisActifs: number
}

export interface PermitTravailSuiviFilters {
  codeSite?: string
  typePermis?: TypePermit | ''
  statut?: StatutPermitTravail | ''
  dateDebut?: string
  dateFin?: string
}

export type TypeDocumentPermitTravail =
  | 'TROUSSE_SECOURS'
  | 'PV_SENSIBILISATION_HSE'
  | 'PHOTO_EPI_BASE'
  | 'PV_KICKOFF_AUTORITES'
  | 'PV_ENVIRONNEMENT'
  | 'PHOTO_AVANCEMENT_CHANTIER'
  | 'PLAN_SAUVETAGE_HAUTEUR'
  | 'KIT_SAUVETAGE_HAUTEUR'
  | 'HARNAIS_SECURITE'
  | 'PIECE_IDENTITE_HABILITE'
  | 'MESURE_VITESSE_VENT'
  | 'PHOTO_EPI_SPECIFIQUE'
  | 'PHOTO_EQUIPEMENTS_ISOLANTS'
  | 'PV_CLOTURE_ENVIRONNEMENT'
  | 'PV_FIN_TRAVAUX'
  | 'PHOTO_PROPRETE_SITE'
  | 'PHOTO_AVANT_TRAVAUX'
  | 'PHOTO_APRES_TRAVAUX'
  | 'PHOTO_DANGERS'
  | 'PHOTOS_INSTALLATIONS'
  | 'ENV_TRI_DECHETS'
  | 'ENV_DELIMITATION_SITE'
  | 'ENV_ACCES_EXISTANT'
  | 'ENV_AUTORISATION_CEF_DREDD'
  | 'ENV_FICHE_TOOLBOX'
  | 'ENV_INVENTAIRE_ESPECES'
  | 'ENV_MATERIELS_DEVERSEMENT'
  | 'ENV_MOYENS_URGENCE_POLLUTION'
  | 'ENV_PROPRETE_AVANT'
  | 'ENV_PHOTO_GENERATEUR_SUPERSILENT'
  | 'ENV_LUTTE_EROSION'
  | 'ENV_REGISTRE_DECHETS'
  | 'ENV_PROPRETE_SITE'
  | 'ENV_REGISTRE_PLAINTES'
  | 'ENV_QUANTITE_DECHETS'
  | 'ENV_ENLEVEMENT_DECHETS'
  | 'ENV_PROPRETE_APRES'

export const DOCUMENT_TYPE_LABELS: Record<TypeDocumentPermitTravail, string> = {
  TROUSSE_SECOURS:            "Trousse de secours",
  PV_SENSIBILISATION_HSE:     "PV de sensibilisation HSE",
  PHOTO_EPI_BASE:              "Photo des intervenants en EPI de base",
  PV_KICKOFF_AUTORITES:        "PV kick-off signé par les autorités locales",
  PV_ENVIRONNEMENT:            "PV Environnement",
  PHOTO_AVANCEMENT_CHANTIER:   "Photo d'avancement du chantier",
  PLAN_SAUVETAGE_HAUTEUR:      "Plan de sauvetage en hauteur",
  KIT_SAUVETAGE_HAUTEUR:       "Kit de sauvetage en hauteur",
  HARNAIS_SECURITE:            "Harnais de sécurité complet",
  PIECE_IDENTITE_HABILITE:     "Pièce d'identité de la personne habilitée",
  MESURE_VITESSE_VENT:         "Mesure de la vitesse du vent",
  PHOTO_EPI_SPECIFIQUE:        "Photo des intervenants en EPI spécifique",
  PHOTO_EQUIPEMENTS_ISOLANTS:  "Photo des équipements isolants",
  PV_CLOTURE_ENVIRONNEMENT:    "PV clôture Environnement",
  PV_FIN_TRAVAUX:              "PV fin travaux",
  PHOTO_PROPRETE_SITE:         "Photo propreté du site et/ou remise en état",
  PHOTO_AVANT_TRAVAUX:         "Photo avant travaux",
  PHOTO_APRES_TRAVAUX:         "Photo après travaux",
  PHOTO_DANGERS:               "Photos des dangers",
  PHOTOS_INSTALLATIONS:        "Photos - installations et matériels utilisés",
  ENV_TRI_DECHETS:             "Mise en place du tri des déchets",
  ENV_DELIMITATION_SITE:       "Délimitation du site avant travaux",
  ENV_ACCES_EXISTANT:          "Accès déjà existant sur site avant chantier",
  ENV_AUTORISATION_CEF_DREDD:  "Autorisation CEF ou DREDD pour l'ouverture de piste",
  ENV_FICHE_TOOLBOX:           "Fiche toolbox de sensibilisation (maîtrise sonore, chasse, faune, flore)",
  ENV_INVENTAIRE_ESPECES:      "Inventaire et suivi des espèces cibles de conservation dans le périmètre du site",
  ENV_MATERIELS_DEVERSEMENT:   "Matériels utilisés pour la maîtrise des déversements",
  ENV_MOYENS_URGENCE_POLLUTION: "Moyens de maîtrise en cas d'urgence liée à une pollution",
  ENV_PROPRETE_AVANT:          "Propreté du site avant intervention",
  ENV_PHOTO_GENERATEUR_SUPERSILENT: "Photo du générateur supersilent sur site",
  ENV_LUTTE_EROSION:           "Lutte contre l'érosion (caniveaux de drainage, revégétalisation)",
  ENV_REGISTRE_DECHETS:        "Registre des déchets",
  ENV_PROPRETE_SITE:           "Propreté du site",
  ENV_REGISTRE_PLAINTES:       "Cahier de registre des plaintes (internes et externes)",
  ENV_QUANTITE_DECHETS:        "Quantité de déchets générés par type",
  ENV_ENLEVEMENT_DECHETS:      "Enlèvement des déchets",
  ENV_PROPRETE_APRES:          "Propreté du site après intervention",
}

/**
 * Matrice des documents obligatoires par permis, croisant le processus du
 * plan de prévention (Nouveau site vs les 4 autres processus regroupés) et
 * le fait qu'il s'agisse d'une première demande ou d'un renouvellement.
 * Doit rester synchronisée avec PermitDocumentRequirementResolver côté API.
 */
const DOCUMENT_MATRIX: Record<'NOUVEAU_SITE' | 'AUTRES', Record<TypePermit, [TypeDocumentPermitTravail[], TypeDocumentPermitTravail[]]>> = {
  NOUVEAU_SITE: {
    GENERAL: [
      ['TROUSSE_SECOURS', 'PV_SENSIBILISATION_HSE', 'PHOTO_EPI_BASE', 'PV_KICKOFF_AUTORITES', 'PV_ENVIRONNEMENT'],
      ['PHOTO_AVANCEMENT_CHANTIER', 'PHOTO_EPI_BASE'],
    ],
    HAUTEUR: [
      ['PLAN_SAUVETAGE_HAUTEUR', 'KIT_SAUVETAGE_HAUTEUR', 'HARNAIS_SECURITE', 'PIECE_IDENTITE_HABILITE', 'TROUSSE_SECOURS', 'MESURE_VITESSE_VENT'],
      ['PHOTO_AVANCEMENT_CHANTIER', 'PHOTO_EPI_SPECIFIQUE'],
    ],
    ELECTRIQUE: [
      ['PIECE_IDENTITE_HABILITE', 'PHOTO_EQUIPEMENTS_ISOLANTS', 'TROUSSE_SECOURS'],
      ['PHOTO_AVANCEMENT_CHANTIER', 'PHOTO_EPI_SPECIFIQUE'],
    ],
  },
  AUTRES: {
    GENERAL: [
      ['TROUSSE_SECOURS', 'PHOTO_EPI_BASE', 'PV_SENSIBILISATION_HSE'],
      ['PHOTO_AVANCEMENT_CHANTIER', 'PHOTO_EPI_BASE'],
    ],
    HAUTEUR: [
      ['PLAN_SAUVETAGE_HAUTEUR', 'KIT_SAUVETAGE_HAUTEUR', 'HARNAIS_SECURITE', 'PIECE_IDENTITE_HABILITE', 'TROUSSE_SECOURS', 'MESURE_VITESSE_VENT'],
      [],
    ],
    ELECTRIQUE: [
      ['PIECE_IDENTITE_HABILITE', 'PHOTO_EQUIPEMENTS_ISOLANTS', 'TROUSSE_SECOURS'],
      ['PHOTO_AVANCEMENT_CHANTIER', 'PHOTO_EPI_SPECIFIQUE'],
    ],
  },
}

/**
 * Pièces environnementales exigées uniquement pour les sites APN/API
 * (permis général / fin de travaux). Synchronisée avec le resolver API.
 */
const ENV_DOCUMENT_MATRIX: Record<'NOUVEAU_SITE' | 'AUTRES', { general: TypeDocumentPermitTravail[]; fin: TypeDocumentPermitTravail[] }> = {
  NOUVEAU_SITE: {
    general: ['ENV_TRI_DECHETS', 'ENV_DELIMITATION_SITE', 'ENV_ACCES_EXISTANT', 'ENV_AUTORISATION_CEF_DREDD', 'ENV_FICHE_TOOLBOX', 'ENV_INVENTAIRE_ESPECES'],
    fin: ['ENV_PHOTO_GENERATEUR_SUPERSILENT', 'ENV_LUTTE_EROSION', 'ENV_REGISTRE_DECHETS', 'ENV_PROPRETE_SITE', 'ENV_REGISTRE_PLAINTES'],
  },
  AUTRES: {
    general: ['ENV_MATERIELS_DEVERSEMENT', 'ENV_MOYENS_URGENCE_POLLUTION', 'ENV_PROPRETE_AVANT'],
    fin: ['ENV_QUANTITE_DECHETS', 'ENV_ENLEVEMENT_DECHETS', 'ENV_PROPRETE_APRES'],
  },
}

export function getRequiredDocumentTypes(
  planTypeIntervention: string | null | undefined,
  typePermis: TypePermit,
  processus: ProcessusPermit,
  apnApi = false,
): TypeDocumentPermitTravail[] {
  const bucket = planTypeIntervention === 'Nouveau site' ? 'NOUVEAU_SITE' : 'AUTRES'
  const index = processus === 'RENOUVELLEMENT' ? 1 : 0
  const base = DOCUMENT_MATRIX[bucket][typePermis][index]
  if (apnApi && typePermis === 'GENERAL') return [...base, ...ENV_DOCUMENT_MATRIX[bucket].general]
  return base
}

/**
 * Documents de clôture, exigés à la clôture manuelle d'un permis — cf.
 * tableau de la recette interne, étape "Fin" / "Validation Fin". Doit
 * rester synchronisée avec PermitDocumentRequirementResolver côté API.
 */
const CLOTURE_DOCUMENT_MATRIX: Record<'NOUVEAU_SITE' | 'AUTRES', TypeDocumentPermitTravail[]> = {
  NOUVEAU_SITE: ['PV_CLOTURE_ENVIRONNEMENT'],
  AUTRES: ['PHOTO_PROPRETE_SITE'],
}

export function getRequiredClotureDocumentTypes(
  planTypeIntervention: string | null | undefined,
  apnApi = false,
  typePermis?: TypePermit,
): TypeDocumentPermitTravail[] {
  const bucket = planTypeIntervention === 'Nouveau site' ? 'NOUVEAU_SITE' : 'AUTRES'
  return [
    ...CLOTURE_DOCUMENT_MATRIX[bucket],
    'PHOTO_AVANT_TRAVAUX',
    ...(apnApi && typePermis === 'GENERAL' ? ENV_DOCUMENT_MATRIX[bucket].fin : []),
  ]
}

export interface ResolvedDocumentRequirements {
  soumission: DocumentRequisLigne[]
  cloture: DocumentRequisLigne[]
  dangers: DocumentRequisLigne | null
  apnApi: boolean
}

/**
 * Les listes calculées par l'API (GET documents-requis) font foi ; la matrice locale n'est qu'un repli
 * (sans pièces APN/API, inconnues tant que le serveur n'a pas répondu) : tant que la requête charge,
 * les écrans qui bloquent une action sur ces listes doivent attendre.
 */
export function resolveDocumentRequirements(
  permit: { planProcess?: string | null; typePermis: TypePermit; processus: ProcessusPermit },
  requis: DocumentsRequisResult | undefined,
): ResolvedDocumentRequirements {
  const dangersAbsents: DocumentRequisLigne = {
    code: 'PHOTO_DANGERS',
    libelle: DOCUMENT_TYPE_LABELS.PHOTO_DANGERS,
    obligatoire: false,
    autoriseNA: true,
    ordre: 0,
  }
  if (requis) {
    return {
      soumission: documentRequisLignes(requis.soumission),
      cloture: documentRequisLignes(requis.cloture),
      dangers: requis.dangers === undefined ? dangersAbsents : requis.dangers,
      apnApi: requis.apnApi,
    }
  }
  return {
    soumission: documentRequisLignes(getRequiredDocumentTypes(permit.planProcess, permit.typePermis, permit.processus, false)),
    cloture: documentRequisLignes(getRequiredClotureDocumentTypes(permit.planProcess, false, permit.typePermis)),
    dangers: dangersAbsents,
    apnApi: false,
  }
}

export const PROCESSUS_LABELS: Record<ProcessusPermit, string> = {
  NOUVEAU_SITE:  "Nouveau site",
  MAINTENANCE:   "Maintenance",
  RENOUVELLEMENT: "Renouvellement",
}

export const TYPE_PERMIT_LABELS: Record<TypePermit, string> = {
  GENERAL:   "Général",
  ELECTRIQUE: "Électrique",
  HAUTEUR:   "Hauteur",
}

export interface DocumentPermitTravail {
  id: string
  type: string
  filePath: string
  mimeType: string
  uploadedAt: string
  capturedAt?: string | null
  nonApplicable?: boolean
  consultedAt?: string | null
}

export interface DocumentRequisLigne {
  code: string
  libelle: string
  obligatoire: boolean
  /** Autorise la case N/A même si le document est obligatoire. */
  autoriseNA: boolean
  ordre: number
}

export type DocumentRequisEntree = string | DocumentRequisLigne

export interface DocumentsRequisResult {
  soumission: DocumentRequisEntree[]
  cloture: DocumentRequisEntree[]
  dangers?: DocumentRequisLigne | null
  apnApi: boolean
}

export function documentRequisLignes(entries: DocumentRequisEntree[] | undefined): DocumentRequisLigne[] {
  return (entries ?? []).map((entry, ordre) =>
    typeof entry === 'string'
      ? { code: entry, libelle: DOCUMENT_TYPE_LABELS[entry as TypeDocumentPermitTravail] ?? entry, obligatoire: true, autoriseNA: false, ordre }
      : entry,
  )
}

export function getMissingDocumentTypes(
  lignes: readonly DocumentRequisLigne[],
  uploadedDocuments: ReadonlyArray<Pick<DocumentPermitTravail, 'type' | 'nonApplicable' | 'filePath'>>,
): string[] {
  const withFile = new Set(
    uploadedDocuments
      .filter((document) => !document.nonApplicable && document.filePath)
      .map((document) => document.type),
  )
  const markedNA = new Set(
    uploadedDocuments.filter((document) => document.nonApplicable).map((document) => document.type),
  )
  // Une case N/A ne remplace pas un document obligatoire, sauf si sa règle autorise explicitement le contournement.
  return lignes
    .filter((ligne) => ligne.obligatoire && !withFile.has(ligne.code) && !(ligne.autoriseNA && markedNA.has(ligne.code)))
    .map((ligne) => ligne.code)
}

export interface DecisionHsePermitTravail {
  id: string
  decision: 'VALIDE' | 'REFUSE'
  commentaire?: string | null
  signatureElectronique: string
  decidedAt: string
  decidePar: { id: number; email: string; name: string; firstname?: string }
}

export interface VersionPermitTravail {
  id: string
  numeroVersion: number
  snapshotData?: Record<string, unknown>
  createdBy: { id: number; email: string; name: string; firstname?: string }
  createdAt: string
  motifResoumission: string | null
}

export interface PermitTravailInput {
  processus: ProcessusPermit
  /** Général auquel rattacher un permis Hauteur ou Électrique. */
  permisGeneralId?: string
  typePermis: TypePermit
  planPreventionId?: string
  codeSite: string
  descriptionTravaux?: string
  dateDebutPrevue?: string
  dateFinPrevue?: string
  engagementAccepte?: boolean
  dangers?: DangerEntry[] | null
  /** Permis Général, Nouveau site uniquement — déplacé depuis le plan de prévention. */
  installations?: InstallationRow[] | null
}

export type StatutPermitTravailPdf = 'EN_COURS' | 'GENERE' | 'ERREUR'

export interface PermitTravailPdfStatus {
  statut: StatutPermitTravailPdf | null
  jobId: string | null
  genereAt?: string | null
  tailleFichier?: number | null
}

export interface GeneratePermitTravailPdfResult {
  jobId: string
  statut: StatutPermitTravailPdf
}

export interface CloturePermData {
  id: string
  typeCloture: TypeCloturePerm
  dateClotureEffective: string
  commentaire?: string | null
  accordClient: boolean
  accordClientAt?: string | null
  clotureBy?: { id: number; name: string; firstname?: string } | null
  createdAt: string
}

export interface PvReceptionStatus {
  statut: StatutPvReceptionPdf | null
  genereAt?: string | null
  tailleFichier?: number | null
}

export interface CloturerPermitResult {
  jobId: string
  statut: string
  message: string
}

export interface DecisionCdpPvReception {
  id: string
  decision: DecisionCdpPv
  decidePar: { id: number; name: string; firstname?: string } | null
  commentaire?: string | null
  signatureElectronique: string
  decidedAt: string
}

export interface KpiIntervention {
  nbPermisCloturesValides: number
  nbPermisCloturesTotal: number
  tauxCloture: number
  delaiMoyenValidationCdp: number
}

export interface PermitTravail {
  '@id'?: string
  id: string
  reference: string
  processus: ProcessusPermit
  typePermis: TypePermit
  planPreventionId?: string | null
  planProcess?: string | null
  interventionId?: string | null
  codeSite: string
  descriptionTravaux: string
  /** Date de début réelle = date de validation du permis (posée par le serveur, R-19). */
  dateDebutPrevue?: string | null
  /** Échéance de validité : validation + 7 jours (Nouveau site) ou 3 jours (autres processus), R-20. */
  dateFinPrevue?: string | null
  statut: StatutPermitTravail
  engagementAccepte: boolean
  dangers?: DangerEntry[] | null
  /** Permis Général, Nouveau site uniquement — déplacé depuis le plan de prévention. */
  installations?: InstallationRow[]
  createdBy: { id: number; email: string; name: string; firstname?: string }
  nomPrestataire?: string | null
  soumisAt?: string | null
  validatedAt?: string | null
  createdAt: string
  documents: DocumentPermitTravail[]
  tousDocumentsConsultes?: boolean
  decisionsHse?: DecisionHsePermitTravail[]
  groupeId?: string | null
  /** R-24 : permis renouvelé (si ce permis est un renouvellement) et rang du renouvellement (R1 → 1). */
  permisOrigineId?: string | null
  numeroRenouvellement?: number | null
  permitsGroupe?: {
    id: string
    reference: string
    typePermis: TypePermit
    statut: StatutPermitTravail
    documents: DocumentPermitTravail[]
  }[]
}
