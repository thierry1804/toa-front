import api from '@/lib/axios'
import type { HydraCollection } from '@/types'

/** Taille de page maximale acceptée par l'API (`pagination_maximum_items_per_page`). */
export const API_MAX_PAGE_SIZE = 100

type Params = Record<string, unknown>

/**
 * Lecture d'une collection. Au-delà de la taille de page maximale, l'API tronque la réponse sans le
 * signaler : les pages suivantes sont alors lues jusqu'au nombre demandé (ou jusqu'à la fin).
 */
export async function getCollection<T>(url: string, params?: Params): Promise<HydraCollection<T>> {
  const wanted = Number(params?.itemsPerPage ?? 0)
  const firstPage = Number(params?.page ?? 1) === 1

  if (wanted <= API_MAX_PAGE_SIZE || !firstPage) {
    return (await api.get<HydraCollection<T>>(url, { params })).data
  }

  const read = async (page: number) =>
    (await api.get<HydraCollection<T>>(url, { params: { ...params, page, itemsPerPage: API_MAX_PAGE_SIZE } })).data

  const first = await read(1)
  // Dédoublonnage : une création pendant la lecture décale les éléments d'une page à l'autre.
  const items = new Map<unknown, T>()
  const add = (member: T[]) => member.forEach((item) => items.set((item as { id?: unknown }).id ?? item, item))
  add(first.member)

  const target = Math.min(wanted, first.totalItems ?? first.member.length)
  for (let page = 2; items.size < target; page++) {
    const before = items.size
    add((await read(page)).member)
    if (items.size === before) break
  }

  return { ...first, member: [...items.values()].slice(0, wanted) }
}
