// Paliers de la matrice des risques (identiques dans les fichiers générés par l'API).
export function getNiveauTone(niveau: number): string {
  if (niveau >= 15) return 'bg-red-100 text-red-800 border-red-200'
  if (niveau >= 8) return 'bg-orange-100 text-orange-800 border-orange-200'
  return 'bg-green-100 text-green-800 border-green-200'
}
