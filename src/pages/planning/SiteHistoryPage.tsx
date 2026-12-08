import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Loader2, MapPin, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { siteHistoryApi, type EtatTravaux } from '@/api/siteHistoryApi'
import { useSearchParamState } from '@/hooks/useSearchParamState'
import { usePermitTravailLabels } from '@/features/permitTravail/usePermitTravailLabels'
import { formatDate } from '@/utils/date'

const ETATS: Record<EtatTravaux, { label: string; variant: 'info' | 'primary' | 'success' | 'danger' | 'secondary' | 'default' }> = {
  planifie: { label: 'Planifié', variant: 'info' },
  en_cours: { label: 'En cours', variant: 'primary' },
  cloture: { label: 'Clôturé', variant: 'success' },
  annule: { label: 'Annulé', variant: 'danger' },
  stand_by: { label: 'Stand By', variant: 'secondary' },
  brouillon: { label: 'Brouillon', variant: 'default' },
}

const MAIN_FILTERS = ['planifie', 'en_cours', 'cloture'] as const

/** Historique des travaux d'un site, recherché par code ou nom. */
export default function SiteHistoryPage() {
  const [query, setQuery] = useSearchParamState('site', '')
  const [input, setInput] = useState(query)
  const [etat, setEtat] = useState<EtatTravaux | null>(null)
  const { typeLabel, statutLabel } = usePermitTravailLabels()

  const enabled = query.trim().length >= 2
  const { data, isFetching, isError } = useQuery({
    queryKey: ['historique-sites', query],
    queryFn: () => siteHistoryApi.search(query.trim()),
    enabled,
  })

  const sites = (data?.sites ?? [])
    .map((site) => ({ ...site, travaux: site.travaux.filter((w) => !etat || w.etat === etat) }))
    .filter((site) => site.travaux.length > 0)

  return (
    <div className="space-y-4">
      <PageHeader
        title="Historique par site"
        description="Travaux planifiés, en cours et clôturés sur un site"
        breadcrumb={[{ label: 'Planification', href: '/planning' }, { label: 'Historique par site' }]}
      />

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(input.trim())
        }}
      >
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Code ou nom du site (2 caractères minimum)"
          aria-label="Code ou nom du site"
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Button type="submit" disabled={input.trim().length < 2}>
          <Search className="mr-2 h-4 w-4" />
          Rechercher
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {[null, ...MAIN_FILTERS].map((value) => (
          <button
            key={value ?? 'tous'}
            type="button"
            aria-pressed={etat === value}
            onClick={() => setEtat(value)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              etat === value ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300 bg-white text-gray-700'
            }`}
          >
            {value ? ETATS[value].label : 'Tous'}
          </button>
        ))}
      </div>

      {isFetching && <Loader2 className="mx-auto h-6 w-6 animate-spin text-gray-400" />}
      {isError && <p role="alert" className="text-sm text-red-600">Recherche impossible. Vérifiez votre connexion.</p>}
      {enabled && data && !isFetching && sites.length === 0 && (
        <p className="py-6 text-center text-sm italic text-gray-400">Aucuns travaux trouvés.</p>
      )}
      {data?.tronque && (
        <p className="text-sm text-amber-700">Seuls les 20 premiers sites sont affichés : précisez la recherche.</p>
      )}

      {sites.map((site) => (
        <section key={site.codeSite} className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <h2 className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 text-sm">
            <MapPin className="h-4 w-4 text-gray-400" aria-hidden />
            <span className="font-semibold text-gray-900">{site.codeSite}</span>
            <span className="text-gray-600">{site.nomSite}</span>
          </h2>
          <ul className="divide-y divide-gray-100">
            {site.travaux.map((work, index) => (
              <li key={`${work.planificationId ?? 'plan'}-${index}`} className="space-y-1.5 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  {work.planificationId ? (
                    <Link to={`/planning/${work.planificationId}`} className="text-sm font-medium text-blue-700 hover:underline">
                      {work.projet ?? '—'}
                    </Link>
                  ) : (
                    <p className="text-sm font-medium text-gray-900">{work.projet ?? '—'}</p>
                  )}
                  <Badge variant={ETATS[work.etat].variant}>{ETATS[work.etat].label}</Badge>
                </div>
                <p className="text-xs text-gray-500">
                  {work.dateDebut ? formatDate(work.dateDebut) : '—'} → {work.dateFin ? formatDate(work.dateFin) : '—'}
                  {work.prestataire ? ` · ${work.prestataire}` : ''}
                </p>
                {work.permis.length > 0 && (
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    {work.permis.map((permit) => (
                      <li key={permit.id}>
                        <Link to={`/permits-travail/${permit.id}`} className="text-blue-700 hover:underline">
                          {permit.reference}
                        </Link>
                        <span className="text-gray-500"> {typeLabel(permit.type)} · {statutLabel(permit.statut)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
