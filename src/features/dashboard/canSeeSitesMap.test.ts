import { describe, expect, it } from 'vitest'
import { canSeeSitesMap } from './canSeeSitesMap'

describe('canSeeSitesMap', () => {
  it.each(['ROLE_HSE', 'ROLE_CHEF_PROJET', 'ROLE_DG', 'ROLE_ADMIN'])('montre la carte à %s', (role) => {
    expect(canSeeSitesMap([role])).toBe(true)
  })

  it.each(['ROLE_PRESTATAIRE', 'ROLE_CHEF_PROJET_PRESTATAIRE'])('la cache à %s', (role) => {
    expect(canSeeSitesMap([role])).toBe(false)
  })
})
