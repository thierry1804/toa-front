const MESSAGES: Record<string, string> = {
  modop_import_invalid_file: 'Fichier illisible : utilisez le modèle Excel (.xlsx).',
  modop_import_bad_columns: 'Les colonnes ne correspondent pas au modèle Excel.',
  modop_import_empty: 'Le fichier ne contient aucun mode opératoire.',
  modop_import_too_many_rows: 'Le fichier dépasse 500 lignes.',
  file_too_large: 'Fichier trop volumineux (2 Mo maximum).',
}

export function parseModopImportError(error: unknown): string {
  const data = (error as { response?: { data?: Record<string, unknown> } })?.response?.data
  const code = String(data?.detail ?? data?.['hydra:description'] ?? '')
  return MESSAGES[code] ?? 'Import impossible. Vérifiez votre connexion et le fichier.'
}
