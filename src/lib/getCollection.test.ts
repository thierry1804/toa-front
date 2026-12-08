import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '@/lib/axios'
import { getCollection } from './getCollection'

vi.mock('@/lib/axios', () => ({ default: { get: vi.fn() } }))

const get = vi.mocked(api.get)

function serve(total: number) {
  get.mockImplementation(async (_url, config) => {
    const { page = 1, itemsPerPage = 30 } = (config?.params ?? {}) as { page?: number; itemsPerPage?: number }
    const size = Math.min(itemsPerPage, 100)
    const ids = Array.from({ length: total }, (_, i) => ({ id: i })).slice((page - 1) * size, page * size)
    return { data: { member: ids, totalItems: total } }
  })
}

beforeEach(() => get.mockReset())

describe('getCollection', () => {
  it('lit toutes les pages au-delà de 100 éléments', async () => {
    serve(250)

    const result = await getCollection('/x', { page: 1, itemsPerPage: 1000 })

    expect(result.member).toHaveLength(250)
    expect(get).toHaveBeenCalledTimes(3)
  })

  it('s’arrête au nombre demandé', async () => {
    serve(900)

    expect((await getCollection('/x', { itemsPerPage: '500' })).member).toHaveLength(500)
    expect(get).toHaveBeenCalledTimes(5)
  })

  it('ne fait qu’une requête pour une petite page', async () => {
    serve(250)

    expect((await getCollection('/x', { page: 2, itemsPerPage: 10 })).member).toHaveLength(10)
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('ne boucle pas si l’API annonce plus d’éléments qu’elle n’en rend', async () => {
    get.mockResolvedValue({ data: { member: [{ id: 1 }], totalItems: 500 } })

    expect((await getCollection('/x', { itemsPerPage: 500 })).member).toHaveLength(1)
    expect(get).toHaveBeenCalledTimes(2)
  })
})
