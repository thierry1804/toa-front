import { useTranslation } from 'react-i18next'
import type { DangerEntry } from '@/types/permitTravail'

interface Props {
  maitrises: boolean
  evaluation?: DangerEntry[] | null
}

const NIVEAUX = { rouge: 'Élevé', jaune: 'Moyenne', vert: 'Faible', '': '-' } as const

/** Réponse enregistrée à la question des dangers, avec l'évaluation saisie si « Non ». */
export default function DangersReponse({ maitrises, evaluation }: Props) {
  const { t } = useTranslation()

  return (
    <div className="space-y-2">
      <p className="text-sm">
        <span className="font-medium text-gray-700">{t('terrain.hazardsQuestion')}</span>{' '}
        <span className={`font-semibold ${maitrises ? 'text-green-700' : 'text-red-700'}`}>
          {t(maitrises ? 'terrain.yes' : 'terrain.no')}
        </span>
      </p>
      {!maitrises && (
        <ul className="space-y-2">
          {(evaluation ?? []).map((entry, index) => (
            <li key={index} className="rounded-md border border-gray-200 bg-white p-3 text-sm">
              <p className="whitespace-pre-line font-medium text-gray-900">{entry.dangers}</p>
              <p className="whitespace-pre-line text-gray-600">{entry.moyensMaitrise}</p>
              <p className="mt-1 text-xs text-gray-500">
                {NIVEAUX[entry.evaluationPreliminaire]} → {NIVEAUX[entry.evaluationFinale]}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
