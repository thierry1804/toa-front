import { describe, expect, it } from 'vitest'
import { planningSiteLabel, planningSiteLine, planningSites } from './planningSites'

const one = { siteCode: 'TAAN001', siteName: 'Antanimena', sites: null }
const two = {
  siteCode: 'TAAN001',
  siteName: 'Antanimena',
  sites: [
    { codeSite: 'TAAN001', nomSite: 'Antanimena' },
    { codeSite: 'TAAN002', nomSite: 'Behoririka' },
  ],
}

describe('planningSites', () => {
  it('donne tous les sites, pas seulement le premier', () => {
    expect(planningSites(two).map((s) => s.codeSite)).toEqual(['TAAN001', 'TAAN002'])
    expect(planningSites(one)).toEqual([{ codeSite: 'TAAN001', nomSite: 'Antanimena' }])
  })

  it('affiche le code et le nom pour un site unique', () => {
    expect(planningSiteLabel(one)).toMatchObject({ code: 'TAAN001', name: 'Antanimena' })
  })

  it('affiche le premier code suivi de points de suspension pour plusieurs sites', () => {
    expect(planningSiteLabel(two)).toMatchObject({ code: 'TAAN001, …', name: null })
  })

  it('tient sur une ligne dans le diagramme de Gantt, code en premier', () => {
    expect(planningSiteLine(one)).toBe('TAAN001 — Antanimena')
    expect(planningSiteLine(two)).toBe('TAAN001, …')
  })
})
