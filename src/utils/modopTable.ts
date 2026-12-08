import type { SectionPlanifieeItem } from '@/types'
import type { RisqueRow } from '@/types/planPrevention'
import type { CategorieRisque } from '@/types/referentiel'

export interface ModopTableRow {
  key: string
  phase: string
  mode: string
  materiel: string
  qui: string
  groupe: string
  sousGroupe: string
  gravite: number | null
  probabilite: number | null
  niveau: number | null
  mesures: string
  residuel: number | null
}

type Task = Pick<ModopTableRow, 'phase' | 'mode' | 'materiel' | 'qui'>

const NO_TASK: Task = { phase: '', mode: '', materiel: '', qui: '' }

function tasksOf(sections: SectionPlanifieeItem[]): [string, Task][] {
  return [...sections]
    .sort((a, b) => a.ordre - b.ordre)
    .flatMap((section) =>
      [...(section.taches ?? [])]
        .sort((a, b) => a.ordre - b.ordre)
        .map((t): [string, Task] => [
          t.id,
          { phase: section.libelle, mode: t.tache, materiel: t.materiel ?? '', qui: t.qui ?? '' },
        ]),
    )
}

// Mêmes règles que le fichier généré par l'API : une ligne par risque, une ligne sans risque pour un
// mode opératoire non évalué, et aucun risque écarté.
export function buildModopRows(
  sections: SectionPlanifieeItem[],
  fallbackSections: SectionPlanifieeItem[],
  risques: RisqueRow[],
  categories: CategorieRisque[],
): ModopTableRow[] {
  const byId = new Map(categories.map((c) => [c.id, c]))

  const row = (task: Task, risque: RisqueRow | null, key: string): ModopTableRow => {
    const chosen = (risque?.categorieIds ?? []).flatMap((id) => byId.get(id) ?? [])
    const groupe = chosen.filter((c) => !c.parentId).map((c) => c.nom).join(', ')
    const sousGroupe = chosen.filter((c) => c.parentId).map((c) => c.nom).join(', ')
    return {
      key,
      ...task,
      groupe: groupe || (sousGroupe ? '' : (risque?.description ?? '')),
      sousGroupe,
      gravite: risque?.gravite ?? null,
      probabilite: risque?.probabilite ?? null,
      niveau: risque ? risque.gravite * risque.probabilite : null,
      mesures: risque?.mesuresPreventives ?? '',
      residuel: risque?.risqueResiduel ?? null,
    }
  }

  const placed = new Set<RisqueRow>()
  const rows = tasksOf(sections).flatMap(([taskId, task]) => {
    const own = risques.filter((r) => r.tachePlanifieeId === taskId)
    own.forEach((r) => placed.add(r))
    return own.length ? own.map((r) => row(task, r, r.localId)) : [row(task, null, taskId)]
  })

  const fallback = new Map(tasksOf(fallbackSections))
  const others = risques
    .filter((r) => !placed.has(r))
    .map((r) => row(fallback.get(r.tachePlanifieeId ?? '') ?? NO_TASK, r, r.localId))

  return [...rows, ...others]
}
