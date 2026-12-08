import { describe, expect, it } from 'vitest'
import { getTypePermisOptions } from './permisAssocies'

describe('getTypePermisOptions', () => {
  it('laisse les trois types libres hors Nouveau site', () => {
    expect(getTypePermisOptions({ typeIntervention: 'VDR', permitGeneralId: 'g' }))
      .toEqual(['GENERAL', 'HAUTEUR', 'ELECTRIQUE'])
  })

  it('impose le Général en premier sur un Nouveau site', () => {
    expect(getTypePermisOptions({ typeIntervention: 'Nouveau site' })).toEqual(['GENERAL'])
  })

  it('ne propose que les permis pas encore rattachés au Général', () => {
    expect(getTypePermisOptions({ typeIntervention: 'Nouveau site', permitGeneralId: 'g', permitHauteurId: 'h' }))
      .toEqual(['ELECTRIQUE'])
  })
})
