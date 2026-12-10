import type { JobResponseRateStatus } from '../JobResponseRateBadge/jobResponseRateCopy'
import {
  filterSeriesByRange,
  parseDateOnly,
  resolvePeriodRange,
  toDateOnlyIso,
  type JobDetailStatsPeriod,
  type JobDetailStatsPublicationRow,
  type JobDetailStatsSummary,
  type JobDetailStatsTimeSeriesByPlace,
  type JobDetailStatsTimeSeriesPoint,
} from './jobDetailStatsPeriod'

const DEMO_RESPONSE_RATE_STATUSES: JobResponseRateStatus[] = ['above', 'expected', 'below']

/** Attach cycling demo badge statuses without changing the base V2 fixture rows. */
export function withJobDetailStatsResponseRates(
  places: JobDetailStatsPublicationRow[],
): JobDetailStatsPublicationRow[] {
  return places.map((place, index) => ({
    ...place,
    responseRate: {
      status: DEMO_RESPONSE_RATE_STATUSES[index % DEMO_RESPONSE_RATE_STATUSES.length],
    },
  }))
}

function seededValue(seed: number, min: number, max: number): number {
  const raw = Math.sin(seed * 12.9898) * 43758.5453
  const fraction = raw - Math.floor(raw)
  return Math.round(min + fraction * (max - min))
}

const SAMPLE_PLACE_DEFINITIONS = [
  {
    id: 'jobs-cz',
    placeName: 'Jobs.cz',
    logoType: 'jobs-cz' as const,
    url: 'https://www.jobs.cz',
    share: 0.67,
    startOffsetDays: 0,
  },
  {
    id: 'prace-cz',
    placeName: 'Práce.cz',
    logoType: 'prace-cz' as const,
    url: 'https://www.prace.cz',
    share: 0.33,
    startOffsetDays: 14,
  },
] as const

function splitTotalsByPlace(
  totalViews: number,
  totalReactions: number,
): JobDetailStatsTimeSeriesByPlace[] {
  let viewsAssigned = 0
  let reactionsAssigned = 0

  return SAMPLE_PLACE_DEFINITIONS.map((place, index) => {
    const isLast = index === SAMPLE_PLACE_DEFINITIONS.length - 1
    const views = isLast ? totalViews - viewsAssigned : Math.round(totalViews * place.share)
    const reactions = isLast
      ? totalReactions - reactionsAssigned
      : Math.round(totalReactions * place.share)
    viewsAssigned += views
    reactionsAssigned += reactions

    return {
      placeId: place.id,
      placeName: place.placeName,
      logoType: place.logoType,
      views,
      reactions,
    }
  })
}

export function buildDailySeries(
  publishedAt: string,
  today: Date = new Date(),
): JobDetailStatsTimeSeriesPoint[] {
  const start = resolvePeriodRange('sincePublication', publishedAt, today).start
  const end = resolvePeriodRange('sincePublication', publishedAt, today).end
  const points: JobDetailStatsTimeSeriesPoint[] = []
  const cursor = new Date(start)

  while (cursor <= end) {
    const iso = toDateOnlyIso(cursor)
    const dayIndex = points.length
    const views = seededValue(dayIndex + 1, 50, 250)
    const reactions = seededValue(dayIndex + 101, 2, 15)
    points.push({
      date: iso,
      views,
      reactions,
      byPlace: splitTotalsByPlace(views, reactions),
    })
    cursor.setDate(cursor.getDate() + 1)
  }

  return points
}

function clipPlaceStartDate(publishedAt: string, startOffsetDays: number, today: Date): string {
  const start = parseDateOnly(publishedAt)
  start.setDate(start.getDate() + startOffsetDays)
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return toDateOnlyIso(start > end ? end : start)
}

export function buildPlaceRowsFromTotals(
  totalViews: number,
  totalReactions: number,
  publication?: { publishedAt: string; today: Date },
): JobDetailStatsPublicationRow[] {
  return splitTotalsByPlace(totalViews, totalReactions).map((place) => {
    const definition = SAMPLE_PLACE_DEFINITIONS.find((item) => item.id === place.placeId)
    const startOffsetDays = definition?.startOffsetDays ?? 0
    const startDate = publication
      ? clipPlaceStartDate(publication.publishedAt, startOffsetDays, publication.today)
      : undefined
    const endDate = publication ? toDateOnlyIso(publication.today) : undefined

    return {
      id: place.placeId,
      placeName: place.placeName,
      logoType: place.logoType,
      url: definition?.url,
      views: place.views,
      reactions: place.reactions,
      startDate,
      endDate,
    }
  })
}

export function summarizeSeries(
  series: JobDetailStatsTimeSeriesPoint[],
  period: { periodStartDate: string; periodEndDate: string },
  publication?: { publishedAt: string; today: Date },
): JobDetailStatsSummary {
  const totalViews = series.reduce((sum, point) => sum + point.views, 0)
  const totalReactions = series.reduce((sum, point) => sum + point.reactions, 0)
  return {
    ...period,
    places: buildPlaceRowsFromTotals(totalViews, totalReactions, publication),
  }
}

export function jobDetailStatsFixtureForPeriod(
  period: JobDetailStatsPeriod,
  publishedAt: string,
  today: Date = new Date(),
) {
  const fullSeries = buildDailySeries(publishedAt, today)
  const range = resolvePeriodRange(period, publishedAt, today)
  const series = filterSeriesByRange(fullSeries, range)
  return {
    series,
    summary: summarizeSeries(
      series,
      {
        periodStartDate: toDateOnlyIso(range.start),
        periodEndDate: toDateOnlyIso(range.end),
      },
      { publishedAt, today },
    ),
  }
}

/**
 * Rows of one job with two advertisements covering every run status
 * (běží, brzy končí, ukončeno) relative to `today`.
 */
export function buildMultiAdvertisementPlaceRows(
  today: Date = new Date(),
): JobDetailStatsPublicationRow[] {
  const shift = (days: number) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
    return toDateOnlyIso(date)
  }

  return [
    {
      id: 'ad-1-jobs-cz',
      placeName: 'Jobs.cz',
      logoType: 'jobs-cz',
      url: 'https://www.jobs.cz',
      advertisementId: 'ad-1',
      advertisementTitle: 'Projektový manažer (m/ž)',
      views: 4120,
      reactions: 186,
      startDate: shift(-20),
      endDate: shift(40),
    },
    {
      id: 'ad-1-prace-cz',
      placeName: 'Práce.cz',
      logoType: 'prace-cz',
      url: 'https://www.prace.cz',
      advertisementId: 'ad-1',
      advertisementTitle: 'Projektový manažer (m/ž)',
      views: 1980,
      reactions: 64,
      startDate: shift(-56),
      endDate: shift(4),
    },
    {
      id: 'ad-2-jobs-cz',
      placeName: 'Jobs.cz',
      logoType: 'jobs-cz',
      url: 'https://www.jobs.cz',
      advertisementId: 'ad-2',
      advertisementTitle: 'Senior Project Manager (remote friendly, English speaking team, Prague)',
      views: 2310,
      reactions: 97,
      startDate: shift(-90),
      endDate: shift(-10),
    },
  ]
}

export function multiAdvertisementFixtureForPeriod(
  period: JobDetailStatsPeriod,
  publishedAt: string,
  today: Date = new Date(),
) {
  const fixture = jobDetailStatsFixtureForPeriod(period, publishedAt, today)

  return {
    series: fixture.series,
    summary: {
      periodStartDate: fixture.summary.periodStartDate,
      periodEndDate: fixture.summary.periodEndDate,
      places: buildMultiAdvertisementPlaceRows(today),
    } satisfies JobDetailStatsSummary,
  }
}

export const sampleJobDetailStatsJobTitle = 'Projektový manažer (m/ž)'

export const sampleJobDetailStatsPublishedAt = '2026-08-01'

export const sampleJobDetailStatsPublishedRecent = '2026-10-25'
