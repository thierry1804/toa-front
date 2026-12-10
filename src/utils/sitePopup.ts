import type { SiteGeoJsonFeature } from '@/types/referentiel'

// Les noms de sites viennent de fichiers importés : ils sont insérés comme texte, jamais comme HTML.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** Bulle d'un site sur la carte : code, nom, district, APN / API, puis localisation détaillée. */
export function buildSitePopupHtml(props: SiteGeoJsonFeature): string {
  const badges = [props.fok, props.com]
    .filter((b): b is string => Boolean(b))
    .map(
      (b) =>
        `<span style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:4px;padding:1px 6px;font-size:11px;color:#1d4ed8">${escapeHtml(b)}</span>`,
    )
    .join('')
  const yesNo = (flag: boolean | undefined) => (flag ? 'Oui' : 'Non')
  const line = (label: string, value: string) =>
    `<p style="margin:0;color:#333"><span style="color:#777">${label} :</span> ${value}</p>`

  return `
    <div style="min-width:180px;padding:4px;font-size:13px;line-height:1.5">
      <p style="font-weight:600;color:#111;margin:0">${escapeHtml(props.cs ?? '-')}</p>
      <p style="color:#111;margin:0 0 4px">${escapeHtml(props.n ?? '-')}</p>
      ${line('District', props.dis ? escapeHtml(props.dis) : '-')}
      ${line('APN', yesNo(props.apn))}
      ${line('API', yesNo(props.api))}
      ${badges ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 0">${badges}</div>` : ''}
      ${props.a != null ? `<p style="font-size:11px;color:#777;margin:4px 0 0">Altitude : ${Number(props.a).toFixed(0)} m</p>` : ''}
    </div>`
}
