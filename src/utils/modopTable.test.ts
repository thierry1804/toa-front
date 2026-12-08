import { describe, expect, it } from 'vitest'
import { buildModopRows } from './modopTable'
import type { RisqueRow } from '@/types/planPrevention'
import type { CategorieRisque } from '@/types/referentiel'

const sections = [
  { id: 's', libelle: 'Montage', ordre: 0, taches: [
    { id: 't1', ordre: 0, tache: 'Baliser' },
    { id: 't2', ordre: 1, tache: 'Monter', qui: 'Cordiste' },
  ] },
]
const categories = [
  { id: 'a', nom: 'Chute' },
  { id: 'a1', nom: 'Hauteur', parentId: 'a' },
] as CategorieRisque[]
const risque = (localId: string, tachePlanifieeId: string): RisqueRow => ({
  localId, tachePlanifieeId, description: 'Texte', categorieIds: ['a', 'a1'],
  gravite: 4, probabilite: 4, mesuresPreventives: 'Harnais', risqueResiduel: 6,
})

describe('buildModopRows', () => {
  it('donne une ligne par risque et garde les modes non évalués', () => {
    const rows = buildModopRows(sections, [], [risque('r1', 't2'), risque('r2', 't2')], categories)

    expect(rows.map((r) => [r.mode, r.niveau])).toEqual([['Baliser', null], ['Monter', 16], ['Monter', 16]])
    expect(rows[1]).toMatchObject({ groupe: 'Chute', sousGroupe: 'Hauteur', residuel: 6 })
  })

  it('n’écarte pas un risque rattaché à une tâche inconnue', () => {
    const rows = buildModopRows(sections, [], [risque('r1', 'ailleurs')], categories)

    expect(rows).toHaveLength(3)
    expect(rows[2]).toMatchObject({ mode: '', niveau: 16 })
  })
})
