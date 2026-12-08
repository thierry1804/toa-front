import { describe, expect, it } from 'vitest'
import { buildSitePopupHtml } from './sitePopup'

const site = {
  id: '1', cs: 'TAAN001', n: 'Antanimena', a: null, c: null,
  fok: null, com: null, dis: 'Antananarivo I', apn: true, api: false,
}

describe('buildSitePopupHtml', () => {
  it('affiche le code, le nom, le district et APN / API', () => {
    const text = buildSitePopupHtml(site).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

    expect(text).toBe('TAAN001 Antanimena District : Antananarivo I APN : Oui API : Non')
  })

  it('n’interprète pas le HTML venant d’un fichier importé', () => {
    const html = buildSitePopupHtml({ ...site, n: '<img src=x onerror=alert(1)>' })

    expect(html).not.toContain('<img')
  })
})
