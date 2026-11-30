import { isEndingSoonDays } from '../JobShared/advertisementSummary'
import type { JobModalPlaceRunStatus } from './jobModalPlaces'
import { parseDateOnly, type JobDetailStatsPublicationRow } from './jobDetailStatsPeriod'

export type JobDetailStatsPlaceAction = 'republish' | 'highlight' | 'extend'

const MS_PER_DAY = 24 * 60 * 60 * 1000

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function advertisementKey(place: JobDetailStatsPublicationRow) {
  return place.advertisementId ?? place.advertisementTitle
}

/** Number of distinct advertisements across the table rows (rows without ad info are ignored). */
export function countJobDetailStatsAdvertisements(places: JobDetailStatsPublicationRow[]) {
  const keys = new Set<string>()

  for (const place of places) {
    const key = advertisementKey(place)
    if (key) {
      keys.add(key)
    }
  }

  return keys.size
}

/** True when one job has more than one advertisement in the stats table. */
export function hasMultipleJobDetailStatsAdvertisements(places: JobDetailStatsPublicationRow[]) {
  return countJobDetailStatsAdvertisements(places) > 1
}

/**
 * Same vocabulary as `JobModalProlong`: běží / brzy končí / ukončeno.
 * Rows without `startDate` were never advertised; without `endDate` they keep running.
 */
export function resolveJobDetailStatsPlaceStatus(
  place: Pick<JobDetailStatsPublicationRow, 'startDate' | 'endDate'>,
  now = new Date(),
): JobModalPlaceRunStatus {
  if (!place.startDate) {
    return 'never'
  }

  if (!place.endDate) {
    return 'running'
  }

  const remaining = Math.round(
    (parseDateOnly(place.endDate).getTime() - startOfDay(now).getTime()) / MS_PER_DAY,
  )

  if (remaining < 0) {
    return 'ended'
  }

  return isEndingSoonDays(remaining) ? 'endingSoon' : 'running'
}

/** ended → Znovuvystavit, running → Zvýraznit, endingSoon → Prodloužit; never advertised → none. */
export function resolveJobDetailStatsPlaceAction(
  status: JobModalPlaceRunStatus,
): JobDetailStatsPlaceAction | undefined {
  switch (status) {
    case 'ended':
      return 'republish'
    case 'running':
      return 'highlight'
    case 'endingSoon':
      return 'extend'
    case 'never':
      return undefined
  }
}
