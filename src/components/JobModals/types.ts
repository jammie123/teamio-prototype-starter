import type { JobPortalLogoType } from '../JobPortalLogo'
import type { JobPublicationStatus } from '../JobShared/types'

export type JobModalPlaceHighlightType =
  | 'jobstip'
  | 'topovani'
  | 'lokality'
  | 'logo'
  | 'facebook'

export interface JobModalPlaceHighlightItem {
  type: JobModalPlaceHighlightType
  priceLabel?: string
  credits?: number
}

export type JobModalPlaceHighlight = JobModalPlaceHighlightType | JobModalPlaceHighlightItem

export interface JobModalCreditAccount {
  id: string
  label: string
}

export interface JobModalPublicationPlace {
  id: string
  name: string
  description?: string
  /** Missing or empty when the place was never advertised. */
  startDate?: string
  endDate?: string
  status?: JobPublicationStatus
  /** When the kusovka was paused (`status: 'disabled'`); shown as `Pauznutý 11.1.2026`. */
  pausedAt?: string
  priceLabel?: string
  credits?: number
  logoType?: JobPortalLogoType
  /** Purchased highlights/add-ons rendered as sub-rows under this jobboard in Prolong. */
  highlights?: JobModalPlaceHighlight[]
}

export interface JobPreviewPublication {
  id: string
  /** Portal name; used as accessible name and tooltip. */
  name: string
  /** Falls back to a logo resolved from `name`. */
  logoType?: JobPortalLogoType
  /** Public URL of the advertisement on this portal. */
  url: string
}

export interface JobModalAdvertisement {
  id: string
  title: string
  createdAt: string
}

export interface JobModalAdvertisementSection {
  advertisement: JobModalAdvertisement
  places: JobModalPublicationPlace[]
  additionalPlaces?: JobModalPublicationPlace[]
}
