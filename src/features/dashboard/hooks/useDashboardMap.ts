import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { activityPlanningApi } from '@/api/activityPlanningApi'
import { permitTravailApi } from '@/api/permitTravailApi'
import { planPreventionApi } from '@/api/planPreventionApi'
import { planningSites } from '@/utils/planningSites'
import { useSitesGeoJson } from '@/features/referentiel/hooks/useReferentiel'
import type { FeatureCollection, Point } from 'geojson'
import type { SiteGeoJsonFeature } from '@/types/referentiel'

/** Statuts correspondant a "en cours" (cf. DashboardKpisService::computeGlobal). */
const PLAN_STATUTS_EN_COURS_EXCLUS = ['VALIDE_HSE', 'REFUSE_HSE']

/** Permis actuellement autorises a travailler (cf. EtatTravaux::PERMIS_AUTORISES cote back). */
const PERMIT_STATUTS_EN_COURS = ['VALIDE', 'VALIDE_HSE', 'EN_COURS', 'PV_REFUSE']

export type DashboardMapEnCoursFilter = '' | 'PERMIT' | 'PLAN'

export function useDashboardMap(
  filterProvider: string,
  filterProcess: string,
  filterEnCours: DashboardMapEnCoursFilter = '',
  options?: { enabled?: boolean },
) {
  const enabled = options?.enabled !== false
  const geoJsonQuery = useSitesGeoJson({ enabled })

  const planningsQuery = useQuery({
    queryKey: ['activity_plannings', 'dashboard_map'],
    queryFn: () => activityPlanningApi.list({ itemsPerPage: 1000 }),
    select: (d) => d.member,
    staleTime: 5 * 60 * 1000,
    enabled,
    retry: false,
  })

  const permitsQuery = useQuery({
    queryKey: ['permits_travail', 'dashboard_map'],
    queryFn: () => permitTravailApi.list({ itemsPerPage: '1000' }),
    select: (d) => d.member,
    staleTime: 5 * 60 * 1000,
    enabled: enabled && filterEnCours === 'PERMIT',
    retry: false,
  })

  const plansQuery = useQuery({
    queryKey: ['plans_prevention', 'dashboard_map'],
    queryFn: () => planPreventionApi.list({ itemsPerPage: '1000' }),
    select: (d) => d.member,
    staleTime: 5 * 60 * 1000,
    enabled: enabled && filterEnCours === 'PLAN',
    retry: false,
  })

  const plannings = useMemo(() => planningsQuery.data ?? [], [planningsQuery.data])
  const permitsEnCours = useMemo(
    () => (permitsQuery.data ?? []).filter((p) => PERMIT_STATUTS_EN_COURS.includes(p.statut)),
    [permitsQuery.data],
  )
  const plansEnCours = useMemo(
    () => (plansQuery.data ?? []).filter((p) => !PLAN_STATUTS_EN_COURS_EXCLUS.includes(p.statut)),
    [plansQuery.data],
  )

  // Le nom de l'entreprise (FK structuree) est prefere au champ libre "provider",
  // qui contient en pratique le nom de la personne saisie a la creation du
  // planning plutot que celui du prestataire. Repli sur "provider" seulement
  // si aucune entreprise n'est rattachee (donnee historique incomplete).
  const providerLabel = (p: (typeof plannings)[number]): string => p.entreprise?.nom || p.provider

  const prestataires = useMemo(
    () => [...new Set(plannings.map(providerLabel).filter(Boolean))].sort(),
    [plannings],
  )

  const processTypes = useMemo(
    () => [...new Set(plannings.map((p) => p.process).filter(Boolean))].sort(),
    [plannings],
  )

  const filteredGeoJson = useMemo((): FeatureCollection<Point, SiteGeoJsonFeature> | null => {
    const gj = geoJsonQuery.data
    if (!gj) return null
    if (!filterProvider && !filterProcess && !filterEnCours) return gj

    const matchingCodes = new Set(
      plannings
        .filter(
          (p) =>
            (!filterProvider || providerLabel(p) === filterProvider) &&
            (!filterProcess || p.process === filterProcess),
        )
        .flatMap((p) => planningSites(p).map((s) => s.codeSite)),
    )

    const enCoursCodes =
      filterEnCours === 'PERMIT'
        ? new Set(permitsEnCours.map((p) => p.codeSite))
        : filterEnCours === 'PLAN'
          ? new Set(plansEnCours.map((p) => p.codeSite))
          : null

    return {
      ...gj,
      features: gj.features.filter(
        (f) =>
          (!filterProvider && !filterProcess ? true : matchingCodes.has(f.properties.cs)) &&
          (!enCoursCodes || enCoursCodes.has(f.properties.cs)),
      ),
    }
  }, [geoJsonQuery.data, plannings, permitsEnCours, plansEnCours, filterProvider, filterProcess, filterEnCours])

  return {
    filteredGeoJson,
    prestataires,
    processTypes,
    isLoading:
      geoJsonQuery.isLoading ||
      planningsQuery.isLoading ||
      (filterEnCours === 'PERMIT' && permitsQuery.isLoading) ||
      (filterEnCours === 'PLAN' && plansQuery.isLoading),
  }
}
