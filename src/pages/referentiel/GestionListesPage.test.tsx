import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@/test/renderHelpers'
import GestionListesPage from './GestionListesPage'

const mocks = vi.hoisted(() => ({ create: vi.fn(), update: vi.fn() }))

const root = { id: 'r1', nom: 'Aire nationale', typeSite: 'APN', parentId: null, createdAt: '2026-01-01', updatedAt: null }
const child = { id: 'c1', nom: 'Faune et flore', typeSite: null, parentId: 'r1', parentNom: 'Aire nationale', createdAt: '2026-01-01', updatedAt: null }

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
vi.mock('@/features/menus/hooks/usePermissions', () => ({
  usePermissions: () => ({ canView: true, canCreate: true, canEdit: true, canDelete: false }),
}))
vi.mock('@/store/ui.store', () => ({
  useUiStore: (selector: (state: { addToast: () => void }) => unknown) => selector({ addToast: vi.fn() }),
}))
vi.mock('@/features/referentiel/hooks/useCategorieRisque', () => ({
  useCategoriesRisqueAll: () => ({ data: { member: [root, child] }, isLoading: false }),
  useCreateCategorieRisque: () => ({ mutate: mocks.create, isPending: false }),
  useUpdateCategorieRisque: () => ({ mutate: mocks.update, isPending: false }),
  useDeleteCategorieRisque: () => ({ mutate: vi.fn(), isPending: false }),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const click = (element: Element) => act(() => { (element as HTMLElement).click() })

function type(element: HTMLInputElement | HTMLSelectElement, value: string) {
  const proto = element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
  act(() => {
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(element, value)
    element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  })
}

const button = (label: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(label))!
const typeSiteSelect = () => document.querySelector<HTMLSelectElement>('select[name="typeSite"]')
const parentSelect = () => document.querySelector<HTMLSelectElement>('select[name="parent"]')!
const nomInput = () => document.querySelector<HTMLInputElement>('input[placeholder="referentiel.listes.modal.nomPlaceholder"]')!

describe('GestionListesPage – aire protégée APN/API', () => {
  it('creates a root category flagged API', async () => {
    await render(<GestionListesPage />)
    click(button('referentiel.listes.newCategory'))
    type(nomInput(), 'Aire internationale')
    type(typeSiteSelect()!, 'API')
    click(button('referentiel.shared.create'))

    expect(mocks.create.mock.calls[0][0]).toMatchObject({ nom: 'Aire internationale', typeSite: 'API', parent: null })
  })

  it('hides the field for a sub-category, which inherits from its parent', async () => {
    await render(<GestionListesPage />)
    click(button('referentiel.listes.newCategory'))
    type(nomInput(), 'Sous-risque')
    type(typeSiteSelect()!, 'APN')
    type(parentSelect(), 'r1')

    expect(typeSiteSelect()).toBeNull()
    click(button('referentiel.shared.create'))
    expect(mocks.create.mock.calls[0][0]).toMatchObject({ typeSite: null })
  })

  it('keeps the flag when an existing root is edited', async () => {
    await render(<GestionListesPage />)
    click(document.querySelector('button[title="referentiel.shared.edit"]')!)

    expect(typeSiteSelect()!.value).toBe('APN')
    click(button('referentiel.shared.update'))
    expect(mocks.update.mock.calls[0][0].data).toMatchObject({ typeSite: 'APN' })
  })

  it('shows the inherited flag on sub-categories in the list', async () => {
    await render(<GestionListesPage />)
    const rows = [...document.querySelectorAll('tbody tr')]

    expect(rows.map((r) => r.querySelector('[data-testid="type-site"]')?.textContent)).toEqual(['APN', 'APN'])
  })
})
