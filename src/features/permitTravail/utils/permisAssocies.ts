import type { TypePermit } from '@/types/permitTravail'

export const TYPES_ASSOCIES: TypePermit[] = ['HAUTEUR', 'ELECTRIQUE']

interface PlanPermis {
  typeIntervention?: string | null
  permitGeneralId?: string | null
  permitHauteurId?: string | null
  permitElectriqueId?: string | null
}

/**
 * Types demandables sur un plan. Nouveau site : le Général d'abord, puis les
 * permis Hauteur / Électrique pas encore rattachés. Autres processus : libre.
 */
export function getTypePermisOptions(plan: PlanPermis | null): TypePermit[] {
  if (plan?.typeIntervention !== 'Nouveau site') return ['GENERAL', ...TYPES_ASSOCIES]
  if (!plan.permitGeneralId) return ['GENERAL']
  return TYPES_ASSOCIES.filter((type) =>
    type === 'HAUTEUR' ? !plan.permitHauteurId : !plan.permitElectriqueId,
  )
}
