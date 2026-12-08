import { useTranslation } from 'react-i18next'

export type ReponseDangers = 'oui' | 'non'

interface Props {
  value: ReponseDangers | null
  onChange: (value: ReponseDangers) => void
  /** Aide affichée sous la réponse « Oui ». */
  yesHint?: string
  disabled?: boolean
}

/** « Les dangers sont-ils efficacement maîtrisés ? » (R-22), pour le permis et l'intervention. */
export default function DangersMaitrisesQuestion({ value, onChange, yesHint, disabled = false }: Props) {
  const { t } = useTranslation()

  return (
    <div className="rounded-lg border-2 border-blue-200 bg-blue-50/40 px-4 py-4">
      <p className="mb-3 text-sm font-semibold text-gray-900">{t('terrain.hazardsQuestion')}</p>
      <div className="flex gap-3">
        {(['oui', 'non'] as const).map((answer) => (
          <button
            key={answer}
            type="button"
            disabled={disabled}
            aria-pressed={value === answer}
            onClick={() => onChange(answer)}
            className={`min-h-11 min-w-24 rounded-lg border px-5 py-2 text-sm font-medium transition-colors ${
              value === answer
                ? answer === 'oui'
                  ? 'border-green-500 bg-green-500 text-white'
                  : 'border-red-500 bg-red-500 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 disabled:opacity-50'
            }`}
          >
            {t(answer === 'oui' ? 'terrain.yes' : 'terrain.no')}
          </button>
        ))}
      </div>
      {value === 'oui' && yesHint && <p className="mt-3 text-xs text-gray-600">{yesHint}</p>}
    </div>
  )
}
