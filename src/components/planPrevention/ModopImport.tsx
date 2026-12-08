import { useRef, useState } from 'react'
import { Download, Loader2, Upload } from 'lucide-react'
import Button from '@/components/ui/Button'
import { planPreventionApi } from '@/api/planPreventionApi'
import { parseModopImportError } from '@/utils/modopImport'
import { useUiStore } from '@/store/ui.store'
import type { ModopImportResult } from '@/types/planPrevention'
import type { SectionRow } from '@/types'

interface Props {
  value: SectionRow[]
  onChange: (sections: SectionRow[]) => void
}

/** Modèle Excel du mode opératoire et import : les phases lues sont ajoutées à la suite des phases saisies. */
export default function ModopImport({ value, onChange }: Props) {
  const addToast = useUiStore((s) => s.addToast)
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<ModopImportResult['errors']>([])

  const downloadTemplate = async () => {
    try {
      await planPreventionApi.downloadModopTemplate()
    } catch {
      addToast({ message: 'Téléchargement impossible. Vérifiez votre connexion.', type: 'error' })
    }
  }

  const importFile = async (file: File) => {
    setBusy(true)
    setErrors([])
    try {
      const result = await planPreventionApi.importModop(file)
      // Un fichier avec des erreurs n'est pas importé à moitié : on les affiche pour correction.
      if (result.errors.length > 0) {
        setErrors(result.errors)
        return
      }
      const imported = result.sections.map((section) => ({
        localId: crypto.randomUUID(),
        libelle: section.libelle,
        libelleMg: '',
        taches: section.taches.map((task) => ({ localId: crypto.randomUUID(), ...task })),
      }))
      onChange([...value, ...imported])
      const count = imported.reduce((total, section) => total + section.taches.length, 0)
      addToast({ message: `${count} mode(s) opératoire(s) importé(s).`, type: 'success' })
    } catch (error) {
      addToast({ message: parseModopImportError(error), type: 'error' })
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => void downloadTemplate()}>
          <Download className="mr-1.5 h-4 w-4" />
          Modèle Excel
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Upload className="mr-1.5 h-4 w-4" />}
          Importer le mode opératoire
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void importFile(file)
          }}
        />
      </div>
      {errors.length > 0 && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-medium">Rien n'a été importé. Corrigez ces lignes du fichier :</p>
          <ul className="mt-1 list-disc pl-5">
            {errors.slice(0, 10).map((error) => (
              <li key={error.line}>Ligne {error.line} : {error.reason}</li>
            ))}
          </ul>
          {errors.length > 10 && <p className="mt-1">… et {errors.length - 10} autre(s) ligne(s).</p>}
        </div>
      )}
    </div>
  )
}
