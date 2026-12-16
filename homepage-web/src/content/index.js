/**
 * Static site content loader.
 *
 * Slot for future groupware CMS / public API:
 *   export async function loadContent(locale) {
 *     const res = await fetch(`/api/content?lang=${locale}`)
 *     if (res.ok) return res.json()
 *     return locale === 'en' ? en : ko
 *   }
 */
import { en } from './en.js'
import { ko } from './ko.js'

export { SITE, INSTAGRAM_URL, INSTAGRAM_HANDLE, CONTACT_EMAIL } from './shared.js'

const BUNDLES = { ko, en }

/** Synchronous static content (MVP). Replace with API fetch when CMS is ready. */
export function getContent(locale) {
  return BUNDLES[locale] ?? ko
}
