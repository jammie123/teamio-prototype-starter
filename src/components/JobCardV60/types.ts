import type { JobResponseRateStatus } from '../JobResponseRateBadge'
import type { OptionColor } from '../OptionList'

export type JobStatus = 'active' | 'published' | 'unpublished' | 'draft' | 'archived'

export type JobCardSelectableStatus = Extract<JobStatus, 'published' | 'unpublished'>

export type JobPublicationStatus = 'active' | 'endingSoon' | 'expired'

export interface JobCardAction {
  id: string
  label: string
  description?: string
  color?: OptionColor
  onClick?: () => void
}

/** A menu item turns into a submenu once it carries nested actions. */
export interface JobCardMenuItem extends JobCardAction {
  count?: number
  actions?: JobCardMenuItem[]
}

export interface JobCardMenuSection {
  id: string
  items: JobCardMenuItem[]
}

/** Extra placement of a publication (e.g. Jobstip, Topováno). */
export interface JobPublicationHighlight {
  id: string
  name: string
  status?: JobPublicationStatus
  /** Pre-formatted `D. M.` or `D. M. YYYY`. */
  startDate: string
  endDate?: string
  viewCount?: number
  reactionCount?: number
}

/** Optional response-rate comparison attached to a publication (shown in its hover card). */
export interface JobPublicationResponseRate {
  status: JobResponseRateStatus
  /** Lower bound of the usual response rate (in %) of similar ads. */
  typicalMin?: number
  /** Upper bound of the usual response rate (in %) of similar ads. */
  typicalMax?: number
  /** Views needed before the ad can be evaluated. */
  minViews?: number
  /** Show inconclusive states (`tooEarly`, `noComparison`) in the hover card. */
  showInconclusive?: boolean
}

/** One job portal the advertisement is published on. Dates are pre-formatted `D. M.` or `D. M. YYYY`. */
export interface JobPublication {
  id: string
  channel: string
  status?: JobPublicationStatus
  startDate: string
  endDate?: string
  viewCount?: number
  reactionCount?: number
  highlights?: JobPublicationHighlight[]
  responseRate?: JobPublicationResponseRate
}

export interface JobAdvertisement {
  id: string
  /** Optional name shown above the status when `showAdvertisementTitle` is on. */
  title?: string
  publications?: JobPublication[]
}

export interface JobCardCandidates {
  /** Count shown in a pink Pill next to Neposouzený (number only). */
  new?: number
  unassessed?: number
  /** Count of candidates waiting for the Hiring Manager's assessment (K ohodnocení). */
  toAssess?: number
  inProgress?: number
  /** Count of candidates in the Opalcovaný stat. */
  opalcovani?: number
  total?: number
}

export type JobCandidateStat = Exclude<keyof JobCardCandidates, 'new'>

export interface JobCardNote {
  author: string
  text: string
  addedAt: string
  showDate?: boolean
}
