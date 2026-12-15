import { useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { formatCount } from '../JobShared/formatCount'
import { JobPortalLogo, jobPortalLogoTypeFromChannel } from '../JobPortalLogo'
import { JobResponseRateBadge } from '../JobResponseRateBadge'
import { Link } from '../Link'
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalTitle,
  ModalTrigger,
  type ModalProps,
} from '../Modal'
import { Skeleton } from '../Skeleton'
import { Spinner } from '../Spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table'
import {
  JobDetailStatsChart,
  JobDetailStatsLegend,
  type JobDetailStatsHiddenSeries,
  type JobDetailStatsSeriesKey,
} from './JobDetailStatsChart'
import { JOB_DETAIL_STATS_COPY, JOB_DETAIL_STATS_PERIOD_LABELS } from './jobDetailStatsCopy'
import { JOB_MODAL_CLOSE_ARIA_LABEL } from './JobModalFrame'
import { JobDetailStatsPeriodHeader } from './JobDetailStatsPeriodHeader'
import {
  formatJobDetailStatsPublicationRange,
  formatJobDetailStatsReactionRate,
  sumJobDetailStatsPlaces,
  type JobDetailStatsPeriod,
  type JobDetailStatsSummary,
  type JobDetailStatsTimeSeriesPoint,
} from './jobDetailStatsPeriod'

export type JobDetailStatsModalStatus = 'loading' | 'ready' | 'empty' | 'error'

export interface JobDetailStatsModalProps extends StyleProps {
  jobId: string
  open?: ModalProps['open']
  defaultOpen?: ModalProps['defaultOpen']
  onOpenChange?: ModalProps['onOpenChange']
  trigger?: ReactNode
  period?: JobDetailStatsPeriod
  defaultPeriod?: JobDetailStatsPeriod
  onPeriodChange?: (period: JobDetailStatsPeriod) => void
  status: JobDetailStatsModalStatus
  series?: JobDetailStatsTimeSeriesPoint[]
  summary?: JobDetailStatsSummary
  /** Volitelný nadpis pozice nad tabulkou (mimo sloupce). */
  jobTitle?: string
  isPeriodLoading?: boolean
  onRetry?: () => void
}

const DEFAULT_HIDDEN_SERIES: JobDetailStatsHiddenSeries = {
  views: false,
  reactions: false,
}

function resolvePeriodRangeLabel(
  period: JobDetailStatsPeriod,
  summary?: JobDetailStatsSummary,
  series: JobDetailStatsTimeSeriesPoint[] = [],
): string {
  if (summary?.periodStartDate && summary.periodEndDate) {
    return formatJobDetailStatsPublicationRange(summary.periodStartDate, summary.periodEndDate)
  }
  if (series.length > 0) {
    return formatJobDetailStatsPublicationRange(series[0].date, series[series.length - 1].date)
  }
  return JOB_DETAIL_STATS_PERIOD_LABELS[period]
}

function formatPlacePublishedRange(
  place: { startDate?: string; endDate?: string },
  summary: JobDetailStatsSummary,
): string {
  const start = place.startDate ?? summary.periodStartDate
  const end = place.endDate ?? summary.periodEndDate
  return formatJobDetailStatsPublicationRange(start, end)
}

export function JobDetailStatsModal({
  jobId,
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  period: periodProp,
  defaultPeriod = 'sincePublication',
  onPeriodChange,
  status,
  series = [],
  summary,
  jobTitle,
  isPeriodLoading = false,
  onRetry,
  className,
}: JobDetailStatsModalProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [internalPeriod, setInternalPeriod] = useState<JobDetailStatsPeriod>(defaultPeriod)
  const [hiddenSeries, setHiddenSeries] =
    useState<JobDetailStatsHiddenSeries>(DEFAULT_HIDDEN_SERIES)

  const period = periodProp ?? internalPeriod

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      if (periodProp === undefined) {
        setInternalPeriod(defaultPeriod)
      }
      onPeriodChange?.(defaultPeriod)
    }
    onOpenChange?.(nextOpen)
  }

  function handlePeriodChange(next: JobDetailStatsPeriod) {
    if (periodProp === undefined) {
      setInternalPeriod(next)
    }
    onPeriodChange?.(next)
  }

  function handleToggleSeries(key: JobDetailStatsSeriesKey) {
    setHiddenSeries((current) => ({
      ...current,
      [key]: !current[key],
    }))
  }

  const showInitialLoading = status === 'loading' && !isPeriodLoading
  const showContentLoading = showInitialLoading || isPeriodLoading
  const isEmpty =
    status === 'empty' || (status === 'ready' && series.length === 0 && !showContentLoading)
  const showChart = status === 'ready' && !isEmpty && !showInitialLoading
  const showError = status === 'error'
  const places = summary?.places ?? []
  const hasResponseRate = places.some((place) => Boolean(place.responseRate))
  const tableTotals = places.length > 0 ? sumJobDetailStatsPlaces(places) : null

  return (
    <Modal open={open} defaultOpen={defaultOpen} onOpenChange={handleOpenChange}>
      {trigger ? <ModalTrigger asChild>{trigger}</ModalTrigger> : null}
      <ModalContent
        ref={contentRef}
        size="wide"
        className={cn('!tm-overflow-visible', className)}
        data-testid="job-detail-stats-modal"
      >
        <ModalTitle className="tm-pb-0 tm-text-2xl">{JOB_DETAIL_STATS_COPY.title}</ModalTitle>
        <ModalClose aria-label={JOB_MODAL_CLOSE_ARIA_LABEL} />
        <ModalBody
          className="tm-flex tm-min-h-0 tm-flex-col tm-gap-6 tm-pb-8"
          data-job-id={jobId}
        >
          <section
            aria-label="Statistický widget"
            className="tm-flex tm-flex-col tm-gap-4 tm-rounded-lg tm-border tm-border-secondary tm-px-3 tm-py-8"
          >
            <div className="tm-flex tm-flex-wrap tm-items-center tm-justify-between tm-gap-x-6 tm-gap-y-2">
              <JobDetailStatsPeriodHeader
                period={period}
                periodRangeLabel={resolvePeriodRangeLabel(period, summary, series)}
                onPeriodChange={handlePeriodChange}
              />
              {showChart ? (
                <JobDetailStatsLegend hiddenSeries={hiddenSeries} onToggleSeries={handleToggleSeries} />
              ) : null}
            </div>
            <div className="tm-relative tm-min-h-[152px] tm-overflow-visible">
              {showError ? (
                <Alert variant="error">
                  <p className="tm-m-0">{JOB_DETAIL_STATS_COPY.error}</p>
                  {onRetry ? (
                    <Button variant="secondary" size="small" className="tm-mt-3" onClick={onRetry}>
                      {JOB_DETAIL_STATS_COPY.retry}
                    </Button>
                  ) : null}
                </Alert>
              ) : null}

              {showInitialLoading ? (
                <Skeleton variant="light" width="100%" height={152} className="tm-block" />
              ) : null}

              {!showError && !showInitialLoading && isEmpty ? (
                <p
                  className="tm-m-0 tm-py-8 tm-text-center tm-text-secondary-default"
                  data-testid="job-detail-stats-empty"
                >
                  {JOB_DETAIL_STATS_COPY.empty}
                </p>
              ) : null}

              {showChart ? (
                <>
                  <JobDetailStatsChart
                    series={series}
                    hiddenSeries={hiddenSeries}
                    onToggleSeries={handleToggleSeries}
                    showLegend={false}
                  />
                  {isPeriodLoading ? (
                    <div
                      className={cn(
                        'tm-absolute',
                        'tm-inset-0',
                        'tm-flex',
                        'tm-items-center',
                        'tm-justify-center',
                        'tm-rounded',
                        'tm-bg-basic/70',
                      )}
                      aria-busy="true"
                    >
                      <Spinner
                        className="tm-h-8 tm-w-8 tm-text-interaction-primary-default"
                        label={JOB_DETAIL_STATS_COPY.periodLoading}
                      />
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </section>

          <section
            aria-label={JOB_DETAIL_STATS_COPY.tableAriaLabel}
            className="tm-flex tm-flex-col tm-gap-2"
          >
            {jobTitle ? (
              <p
                className="tm-m-0 tm-text-sm tm-font-medium tm-text-primary-default"
                data-testid="job-detail-stats-job-title"
              >
                {jobTitle}
              </p>
            ) : null}
            <div className="tm-relative tm-min-h-[4.5rem]">
              {showInitialLoading ? (
                <Skeleton variant="light" width="100%" height={48} className="tm-block" />
              ) : summary && summary.places.length > 0 ? (
                <>
                  <Table
                    aria-label={JOB_DETAIL_STATS_COPY.tableAriaLabel}
                    className="tm-hidden md:tm-table tm-w-full tm-table-fixed tm-text-sm"
                  >
                    <colgroup>
                      <col className="tm-w-[24%]" />
                      <col className="tm-w-[26%]" />
                      <col className="tm-w-[14%]" />
                      <col className="tm-w-[14%]" />
                      <col className="tm-w-[22%]" />
                      {hasResponseRate ? (
                        <col
                          data-testid="job-detail-stats-response-rate-col"
                          className="tm-w-[12rem]"
                        />
                      ) : null}
                    </colgroup>
                    <TableHead>
                      <TableRow>
                        <TableHeader
                          scope="col"
                          className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0"
                        >
                          {JOB_DETAIL_STATS_COPY.columns.place}
                        </TableHeader>
                        <TableHeader
                          scope="col"
                          className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0 tm-whitespace-nowrap"
                        >
                          {JOB_DETAIL_STATS_COPY.columns.published}
                        </TableHeader>
                        <TableHeader
                          scope="col"
                          className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0 tm-text-right"
                        >
                          {JOB_DETAIL_STATS_COPY.columns.views}
                        </TableHeader>
                        <TableHeader
                          scope="col"
                          className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0 tm-text-right"
                        >
                          {JOB_DETAIL_STATS_COPY.columns.reactions}
                        </TableHeader>
                        <TableHeader
                          scope="col"
                          className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0 tm-text-right tm-whitespace-nowrap"
                        >
                          {JOB_DETAIL_STATS_COPY.columns.reactionRate}
                        </TableHeader>
                        {hasResponseRate ? (
                          <TableHeader
                            scope="col"
                            className="tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0"
                          >
                            <span className="tm-sr-only">
                              {JOB_DETAIL_STATS_COPY.columns.responseRateComparison}
                            </span>
                          </TableHeader>
                        ) : null}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {summary.places.map((place) => (
                        <TableRow key={place.id}>
                          <TableCell className="tm-px-2 tm-py-1.5">
                            <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-2">
                              <JobPortalLogo
                                type={
                                  place.logoType ?? jobPortalLogoTypeFromChannel(place.placeName)
                                }
                                title=""
                                className="tm-size-5 tm-shrink-0"
                              />
                              <span className="tm-min-w-0 tm-truncate tm-text-sm tm-font-normal tm-leading-tight tm-text-primary-default">
                                {place.placeName}
                              </span>
                              {place.url ? (
                                <Link
                                  href={place.url}
                                  target="_blank"
                                  variant="secondary"
                                  underlined="never"
                                  aria-label={`${JOB_DETAIL_STATS_COPY.openPlace}: ${place.placeName}`}
                                  className="tm-shrink-0"
                                  data-testid="job-detail-stats-place-external-link"
                                >
                                  <Icon name="external-link" className="tm-text-base" />
                                </Link>
                              ) : null}
                            </span>
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 tm-text-13 tm-whitespace-nowrap tm-text-primary-default">
                            {formatPlacePublishedRange(place, summary)}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 tm-text-13 tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatCount(place.views)}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 tm-text-13 tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatCount(place.reactions)}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 tm-text-13 tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatJobDetailStatsReactionRate(place.views, place.reactions)}
                          </TableCell>
                          {hasResponseRate ? (
                            <TableCell
                              data-testid="job-detail-stats-place-response-rate"
                              className="tm-px-2 tm-py-1.5"
                            >
                              {place.responseRate ? (
                                <JobResponseRateBadge
                                  status={place.responseRate.status}
                                  responses={place.reactions}
                                  views={place.views}
                                  typicalMin={place.responseRate.typicalMin}
                                  typicalMax={place.responseRate.typicalMax}
                                  minViews={place.responseRate.minViews}
                                  showInconclusive={place.responseRate.showInconclusive}
                                  placement="top-end"
                                  portalContainerRef={contentRef}
                                />
                              ) : null}
                            </TableCell>
                          ) : null}
                        </TableRow>
                      ))}
                      {tableTotals ? (
                        <TableRow data-testid="job-detail-stats-table-total">
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0 tm-text-sm tm-font-semibold tm-text-primary-default">
                            {JOB_DETAIL_STATS_COPY.columns.total}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0 tm-text-13 tm-font-semibold tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatCount(tableTotals.views)}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0 tm-text-13 tm-font-semibold tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatCount(tableTotals.reactions)}
                          </TableCell>
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0 tm-text-13 tm-font-semibold tm-tabular-nums tm-text-right tm-text-primary-default">
                            {formatJobDetailStatsReactionRate(
                              tableTotals.views,
                              tableTotals.reactions,
                            )}
                          </TableCell>
                          {hasResponseRate ? (
                            <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                          ) : null}
                        </TableRow>
                      ) : null}
                    </TableBody>
                  </Table>

                  <div
                    className="tm-flex tm-flex-col tm-gap-3 md:tm-hidden"
                    data-testid="job-detail-stats-cards"
                  >
                    {summary.places.map((place) => (
                      <article
                        key={place.id}
                        className="tm-flex tm-flex-col tm-gap-3 tm-rounded-lg tm-border tm-border-secondary tm-bg-basic tm-p-4"
                        data-testid="job-detail-stats-card"
                      >
                        <div className="tm-flex tm-items-center tm-justify-between tm-gap-2">
                          <div className="tm-flex tm-min-w-0 tm-items-center tm-gap-2">
                            <JobPortalLogo
                              type={
                                place.logoType ?? jobPortalLogoTypeFromChannel(place.placeName)
                              }
                              title=""
                              className="tm-size-6 tm-shrink-0"
                            />
                            <span className="tm-min-w-0 tm-truncate tm-text-base tm-font-semibold tm-leading-tight tm-text-primary-default">
                              {place.placeName}
                            </span>
                          </div>
                          {place.url ? (
                            <Link
                              href={place.url}
                              target="_blank"
                              variant="secondary"
                              underlined="never"
                              aria-label={`${JOB_DETAIL_STATS_COPY.openPlace}: ${place.placeName}`}
                              className="tm-inline-flex tm-size-8 tm-shrink-0 tm-items-center tm-justify-center tm-rounded tm-border tm-border-secondary"
                              data-testid="job-detail-stats-card-external-link"
                            >
                              <Icon name="external-link" className="tm-text-base" />
                            </Link>
                          ) : null}
                        </div>
                        <dl className="tm-m-0 tm-flex tm-flex-col tm-gap-2 tm-text-sm">
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.published}:
                            </dt>
                            <dd className="tm-m-0 tm-font-medium tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatPlacePublishedRange(place, summary)}
                            </dd>
                          </div>
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.views}:
                            </dt>
                            <dd className="tm-m-0 tm-font-medium tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatCount(place.views)}
                            </dd>
                          </div>
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.reactions}:
                            </dt>
                            <dd className="tm-m-0 tm-font-medium tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatCount(place.reactions)}
                            </dd>
                          </div>
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.reactionRate}:
                            </dt>
                            <dd className="tm-m-0 tm-flex tm-flex-wrap tm-items-center tm-gap-2 tm-font-medium tm-tabular-nums tm-text-left tm-text-primary-default">
                              <span>
                                {formatJobDetailStatsReactionRate(place.views, place.reactions)}
                              </span>
                              {place.responseRate ? (
                                <span
                                  className="tm-shrink-0"
                                  data-testid="job-detail-stats-card-response-rate"
                                >
                                  <JobResponseRateBadge
                                    status={place.responseRate.status}
                                    responses={place.reactions}
                                    views={place.views}
                                    typicalMin={place.responseRate.typicalMin}
                                    typicalMax={place.responseRate.typicalMax}
                                    minViews={place.responseRate.minViews}
                                    showInconclusive={place.responseRate.showInconclusive}
                                    placement="top-end"
                                    portalContainerRef={contentRef}
                                  />
                                </span>
                              ) : null}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                    {tableTotals ? (
                      <article
                        className="tm-flex tm-flex-col tm-gap-3 tm-rounded-lg tm-border tm-border-secondary tm-bg-basic tm-p-4 tm-text-primary-default"
                        data-testid="job-detail-stats-cards-total"
                      >
                        <div className="tm-text-base tm-font-semibold tm-leading-tight">
                          {JOB_DETAIL_STATS_COPY.columns.total}
                        </div>
                        <dl className="tm-m-0 tm-flex tm-flex-col tm-gap-2 tm-text-sm">
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.views}:
                            </dt>
                            <dd className="tm-m-0 tm-font-semibold tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatCount(tableTotals.views)}
                            </dd>
                          </div>
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.reactions}:
                            </dt>
                            <dd className="tm-m-0 tm-font-semibold tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatCount(tableTotals.reactions)}
                            </dd>
                          </div>
                          <div className="tm-grid tm-grid-cols-[150px_minmax(0,1fr)] tm-items-center tm-gap-3">
                            <dt className="tm-text-secondary-default">
                              {JOB_DETAIL_STATS_COPY.columns.reactionRate}:
                            </dt>
                            <dd className="tm-m-0 tm-font-semibold tm-tabular-nums tm-text-left tm-text-primary-default">
                              {formatJobDetailStatsReactionRate(
                                tableTotals.views,
                                tableTotals.reactions,
                              )}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ) : null}
                  </div>
                </>
              ) : null}
              {isPeriodLoading && summary && summary.places.length > 0 && !showInitialLoading ? (
                <div
                  className={cn(
                    'tm-absolute',
                    'tm-inset-0',
                    'tm-flex',
                    'tm-items-center',
                    'tm-justify-center',
                    'tm-rounded',
                    'tm-bg-basic/70',
                  )}
                  aria-busy="true"
                >
                  <Spinner
                    className="tm-h-6 tm-w-6 tm-text-interaction-primary-default"
                    label={JOB_DETAIL_STATS_COPY.periodLoading}
                  />
                </div>
              ) : null}
            </div>
          </section>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}

JobDetailStatsModal.displayName = 'JobDetailStatsModal'
