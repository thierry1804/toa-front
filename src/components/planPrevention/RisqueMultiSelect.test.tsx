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

describe('RisqueMultiSelect : badge APN / API', () => {
  const typed = [
    { id: 'r', nom: 'Aire protégée', typeSite: 'APN' },
    { id: 'r1', nom: 'Faune', parentId: 'r' },
    { id: 's', nom: 'Social' },
    { id: 's1', nom: 'Riverains', parentId: 's', typeSite: 'API' },
  ] as CategorieRisque[]
  const badges = (root: ParentNode) => [...root.querySelectorAll('[data-testid="type-site"]')].map((b) => b.textContent)

  it('marque le groupe et le sous-groupe qui en hérite, dans la liste et les étiquettes', async () => {
    const { container } = await render(
      <RisqueMultiSelect categories={typed} categorieIds={['r', 'r1']} onChange={vi.fn()} />,
    )
    expect(badges(container)).toEqual(['APN', 'APN'])
    await click(container.querySelector('[role="combobox"]')!)
    expect([...document.body.querySelectorAll('label')].map((l) => badges(l))).toEqual([['APN'], ['APN'], []])
  })

  it('marque un sous-groupe typé lui-même sous un groupe non typé', async () => {
    const { container } = await render(
      <RisqueMultiSelect categories={typed} categorieIds={['s', 's1']} onChange={vi.fn()} disabled />,
    )
    expect(badges(container)).toEqual(['API'])
  })
})
