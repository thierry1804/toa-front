import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import { planPreventionApi } from '@/api/planPreventionApi'
import { useUiStore } from '@/store/ui.store'
import { getNiveauTone } from '@/utils/riskTone'
import type { ModopTableRow } from '@/utils/modopTable'

interface Props {
  planId: string
  reference: string
  rows: ModopTableRow[]
}

const HEADERS = [
  'Phase', 'Mode opératoire', 'Matériel / Outillage', 'Qui ?', 'Groupe de risque', 'Sous-groupe',
  'G', 'P', 'Niveau', 'Mesures préventives', 'Résiduel',
]

function LevelCell({ value }: { value: number | null }) {
  return (
    <td className={`border border-gray-200 px-2 py-1.5 text-center font-semibold ${value == null ? '' : getNiveauTone(value)}`}>
      {value ?? '—'}
    </td>
  )
}

/** Tableau « Mode opératoire + analyse des risques », pour la relecture avant soumission et la validation. */
export default function ModopAnalyseTable({ planId, reference, rows }: Props) {
  const addToast = useUiStore((s) => s.addToast)
  const [busy, setBusy] = useState<'xlsx' | 'pdf' | null>(null)

  const download = async (format: 'xlsx' | 'pdf') => {
    setBusy(format)
    try {
      await planPreventionApi.downloadModopAnalyse(planId, format, reference)
    } catch {
      addToast({ message: 'Téléchargement impossible. Vérifiez votre connexion.', type: 'error' })
    } finally {
      setBusy(null)
    }
  }

  if (rows.length === 0) {
    return <p className="py-4 text-center text-sm italic text-gray-400">Aucun mode opératoire.</p>
  }

  const cell = 'border border-gray-200 px-2 py-1.5'

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(['xlsx', 'pdf'] as const).map((format) => (
          <Button key={format} type="button" variant="outline" size="sm" disabled={busy !== null} onClick={() => void download(format)}>
            {busy === format ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />}
            {format === 'xlsx' ? 'Excel' : 'PDF'}
          </Button>
        ))}
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-[1100px] border-collapse text-xs text-gray-800">
          <thead className="sticky top-0 bg-gray-100">
            <tr>
              {HEADERS.map((header) => (
                <th key={header} className={`${cell} text-left font-semibold text-gray-600`}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="align-top">
                <td className={cell}>{row.phase || '—'}</td>
                <td className={cell}>{row.mode || '—'}</td>
                <td className={cell}>{row.materiel || '—'}</td>
                <td className={cell}>{row.qui || '—'}</td>
                <td className={cell}>{row.groupe || '—'}</td>
                <td className={cell}>{row.sousGroupe || '—'}</td>
                <td className={`${cell} text-center`}>{row.gravite ?? '—'}</td>
                <td className={`${cell} text-center`}>{row.probabilite ?? '—'}</td>
                <LevelCell value={row.niveau} />
                <td className={`${cell} min-w-[14rem] whitespace-pre-wrap`}>{row.mesures || '—'}</td>
                <LevelCell value={row.residuel} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400">
        Niveau = Gravité (G) × Probabilité (P). Faible : moins de 8 · Moyen : 8 à 14 · Élevé : 15 et plus.
      </p>
    </div>
  )
}
