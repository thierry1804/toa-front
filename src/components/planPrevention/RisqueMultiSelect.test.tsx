import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, click, render } from '@/test/renderHelpers'
import RisqueMultiSelect from './RisqueMultiSelect'
import type { CategorieRisque } from '@/types/referentiel'

const categories = [
  { id: 'a', nom: 'Chute' },
  { id: 'a1', nom: 'Chute de hauteur', parentId: 'a' },
  { id: 'a2', nom: 'Chute de plain-pied', parentId: 'a' },
  { id: 'b', nom: 'Électrique' },
] as CategorieRisque[]

async function choose(selected: string[], label: string) {
  const onChange = vi.fn()
  const { container } = await render(
    <RisqueMultiSelect categories={categories} categorieIds={selected} onChange={onChange} />,
  )
  await click(container.querySelector('[role="combobox"]')!)
  const option = [...document.body.querySelectorAll('label')].find((l) => l.textContent === label)!
  await click(option.querySelector('input')!)
  return onChange.mock.calls[0]?.[0]
}

afterEach(() => cleanup())

describe('RisqueMultiSelect : un groupe et un sous-groupe', () => {
  it('remplace le groupe au lieu d’en ajouter un second', async () => {
    expect(await choose(['a', 'a1'], 'Électrique')).toEqual(['b'])
  })

  it('remplace le sous-groupe au lieu d’en ajouter un second', async () => {
    expect(await choose(['a', 'a1'], 'Chute de plain-pied')).toEqual(['a', 'a2'])
  })

  it('garde le groupe quand le sous-groupe est décoché', async () => {
    expect(await choose(['a', 'a1'], 'Chute de hauteur')).toEqual(['a'])
  })
})
