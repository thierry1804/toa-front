// Carte des sites du tableau de bord : HSE, chef de projet et DG de TOA, en plus des administrateurs.
const MAP_ROLES = ['ROLE_SUPER_ADMIN', 'ROLE_ADMIN', 'ROLE_HSE', 'ROLE_CHEF_PROJET', 'ROLE_DG']

export function canSeeSitesMap(roles: string[]): boolean {
  return roles.some((role) => MAP_ROLES.includes(role))
}
