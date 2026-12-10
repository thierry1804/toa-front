import type { ActivityPlanning, PlanSite } from '@/types'

type WithSites = Pick<ActivityPlanning, 'siteCode' | 'siteName' | 'sites'>

/** Tous les sites d'une planification (`siteCode` / `siteName` ne portent que le premier). */
export function planningSites(planning: WithSites): PlanSite[] {
  return planning.sites?.length
    ? planning.sites
    : [{ codeSite: planning.siteCode, nomSite: planning.siteName }]
}

/** Libellé de la colonne Site : le code d'abord, le nom seulement pour un site unique. */
export function planningSiteLabel(planning: WithSites): { code: string; name: string | null; all: string } {
  const sites = planningSites(planning)
  const single = sites.length === 1
  return {
    code: single ? sites[0].codeSite : `${sites[0].codeSite}, …`,
    name: single ? sites[0].nomSite : null,
    all: sites.map((s) => `${s.codeSite} - ${s.nomSite}`).join('\n'),
  }
}

/** Libellé sur une seule ligne : « CODE — Nom » pour un site unique, « CODE, … » sinon. */
export function planningSiteLine(planning: WithSites): string {
  const { code, name } = planningSiteLabel(planning)
  return name ? `${code} - ${name}` : code
}
