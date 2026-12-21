import type { PermitTravail } from '@/types/permitTravail'

type DeletablePermit = Pick<PermitTravail, 'statut' | 'createdBy'>

export function canDeletePermit(
  permit: DeletablePermit,
  currentUserId?: string | null,
  hasBypass = false,
): boolean {
  if (permit.statut !== 'BROUILLON') return false

  // Bypass (Superadmin/HSE avec bypass_ownership sur permit_travail.delete, cote
  // backend) : peut supprimer un brouillon qu'il n'a pas cree lui-meme.
  if (hasBypass) return true

  return (
    typeof currentUserId === 'string' &&
    currentUserId.trim() !== '' &&
    String(permit.createdBy.id) === currentUserId
  )
}
