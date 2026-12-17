import type { KnownIconName } from '../../Icon'

/**
 * Picks the icon for a publication highlight placement:
 * - "Topováno" / "Topování" -> arrow-up-to-line
 * - All other highlights (Jobstip, Supermax, Zvýraznění, Facebook, …) -> megaphone
 */
export function getHighlightIconName(name: string): KnownIconName {
  return /topov/i.test(name) ? 'arrow-up-to-line' : 'megaphone'
}
