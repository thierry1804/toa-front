import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TYPES_ASSOCIES } from '@/features/permitTravail/utils/permisAssocies'
import { TYPE_PERMIT_LABELS, type TypePermit } from '@/types/permitTravail'

interface PermisAssociesPromptProps {
  /** Référence du permis Général qui vient d'être soumis. */
  reference: string
  /** Nouveau site : au moins un permis associé, pas de réponse « Non ». */
  obligatoire: boolean
  onContinue: (types: TypePermit[]) => void
  onSkip: () => void
}

export default function PermisAssociesPrompt({ reference, obligatoire, onContinue, onSkip }: PermisAssociesPromptProps) {
  const [avecAssocies, setAvecAssocies] = useState(obligatoire)
  const [types, setTypes] = useState<TypePermit[]>([])

  const toggle = (type: TypePermit) =>
    setTypes((prev) => TYPES_ASSOCIES.filter((t) => (t === type ? !prev.includes(t) : prev.includes(t))))

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          <CheckCircle2 className="mr-2 inline h-5 w-5 text-green-600" />
          Permis Général {reference} soumis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {obligatoire ? (
          <p className="text-sm text-gray-700">
            Nouveau site : demandez au moins un permis associé. Le Général ne sera validé par le HSE
            qu&apos;après sa soumission.
          </p>
        ) : (
          <>
            <p className="text-sm font-semibold text-gray-900">Soumettre avec permis associé(s) ?</p>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onSkip}>Non</Button>
              <Button type="button" aria-pressed={avecAssocies} onClick={() => setAvecAssocies(true)}>Oui</Button>
            </div>
          </>
        )}

        {avecAssocies && (
          <>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-gray-700">Permis associé(s) à remplir</legend>
              {TYPES_ASSOCIES.map((type) => (
                <label key={type} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-gray-200 px-4">
                  <input
                    type="checkbox"
                    checked={types.includes(type)}
                    onChange={() => toggle(type)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600"
                  />
                  <span className="text-sm text-gray-800">{TYPE_PERMIT_LABELS[type]}</span>
                </label>
              ))}
            </fieldset>
            <Button type="button" disabled={types.length === 0} onClick={() => onContinue(types)}>
              Continuer
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
