import { useRef, useState } from 'react'
import { cn } from '../../lib/cn'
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
} from '../Modal'
import { Skeleton } from '../Skeleton'
import { Spinner } from '../Spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../Table'
import {
  JobDetailStatsChart,
  JobDetailStatsLegend,
  type JobDetailStatsHiddenSeries,
  type JobDetailStatsSeriesKey,
} from './JobDetailStatsChart'
import {
  hasMultipleJobDetailStatsAdvertisements,
  resolveJobDetailStatsPlaceStatus,
} from './jobDetailStatsAdvertisements'
import {
  JOB_DETAIL_STATS_COPY,
  JOB_DETAIL_STATS_PERIOD_LABELS,
} from './jobDetailStatsCopy'
import type { JobDetailStatsModalProps } from './JobDetailStatsModal'
import { JobDetailStatsPeriodHeader } from './JobDetailStatsPeriodHeader'
import {
  formatJobDetailStatsPublicationRange,
  formatJobDetailStatsReactionRate,
  sumJobDetailStatsPlaces,
  type JobDetailStatsPeriod,
  type JobDetailStatsSummary,
  type JobDetailStatsTimeSeriesPoint,
} from './jobDetailStatsPeriod'
import { JOB_MODAL_CLOSE_ARIA_LABEL } from './JobModalFrame'
import { placeStatusLabel, placeStatusToneClass } from './jobModalPlaces'

export interface JobDetailStatsModalV3Props extends JobDetailStatsModalProps {
  /**
   * Column "Název inzerátu". `undefined` (default) = automatic: shown only when the rows belong to
   * more than one advertisement of the job. Set explicitly to override.
   */
  showAdvertisementColumn?: boolean
  /** Reference "today" for the běží / brzy končí / ukončeno status. Defaults to `new Date()`. */
  today?: Date
}

const DEFAULT_HIDDEN_SERIES: JobDetailStatsHiddenSeries = {
  views: false,
  reactions: false,
}

const HEADER_CELL_CLASS =
  'tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0'
const BODY_CELL_CLASS = 'tm-px-2 tm-py-1.5'
const NUMERIC_CELL_CLASS =
  'tm-text-13 tm-tabular-nums tm-text-right tm-text-primary-default'

function resolvePeriodRangeLabel(
  period: JobDetailStatsPeriod,
  summary?: JobDetailStatsSummary,
  series: JobDetailStatsTimeSeriesPoint[] = [],
): string {
  if (summary?.periodStartDate && summary.periodEndDate) {
    return formatJobDetailStatsPublicationRange(
      summary.periodStartDate,
      summary.periodEndDate,
    )
  }
  if (series.length > 0) {
    return formatJobDetailStatsPublicationRange(
      series[0].date,
      series[series.length - 1].date,
    )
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

export function JobDetailStatsModalV3({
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
  showAdvertisementColumn,
  today,
  className,
}: JobDetailStatsModalV3Props) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [internalPeriod, setInternalPeriod] =
    useState<JobDetailStatsPeriod>(defaultPeriod)
  const [hiddenSeries, setHiddenSeries] = useState<JobDetailStatsHiddenSeries>(
    DEFAULT_HIDDEN_SERIES,
  )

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
    status === 'empty' ||
    (status === 'ready' && series.length === 0 && !showContentLoading)
  const showChart = status === 'ready' && !isEmpty && !showInitialLoading
  const showError = status === 'error'
  const places = summary?.places ?? []
  const tableTotals = places.length > 0 ? sumJobDetailStatsPlaces(places) : null

  const hasMultipleAdvertisements =
    hasMultipleJobDetailStatsAdvertisements(places)
  const showAdColumn = showAdvertisementColumn ?? hasMultipleAdvertisements
  const now = today ?? new Date()
  // The job title only labels a single-advertisement table; with several ads the column replaces it.
  const showJobTitle = Boolean(jobTitle) && !showAdColumn

  return (
    <Modal
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
    >
      {trigger ? <ModalTrigger asChild>{trigger}</ModalTrigger> : null}
      <ModalContent
        ref={contentRef}
        // The extra "Název inzerátu" column needs more room than the 900px `wide` modal.
        size={showAdColumn ? 'full' : 'wide'}
        className={cn('!tm-overflow-visible', className)}
        data-testid="job-detail-stats-modal"
      >
        <ModalTitle className="tm-pb-0 tm-text-2xl">
          {JOB_DETAIL_STATS_COPY.title}
        </ModalTitle>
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
                periodRangeLabel={resolvePeriodRangeLabel(
                  period,
                  summary,
                  series,
                )}
                onPeriodChange={handlePeriodChange}
              />
              {showChart ? (
                <JobDetailStatsLegend
                  hiddenSeries={hiddenSeries}
                  onToggleSeries={handleToggleSeries}
                />
              ) : null}
            </div>
            <div className="tm-relative tm-min-h-[152px] tm-overflow-visible">
              {showError ? (
                <Alert variant="error">
                  <p className="tm-m-0">{JOB_DETAIL_STATS_COPY.error}</p>
                  {onRetry ? (
                    <Button
                      variant="secondary"
                      size="small"
                      className="tm-mt-3"
                      onClick={onRetry}
                    >
                      {JOB_DETAIL_STATS_COPY.retry}
                    </Button>
                  ) : null}
                </Alert>
              ) : null}

              {showInitialLoading ? (
                <Skeleton
                  variant="light"
                  width="100%"
                  height={152}
                  className="tm-block"
                />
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
            {showJobTitle ? (
              <p
                className="tm-m-0 tm-text-sm tm-font-medium tm-text-primary-default"
                data-testid="job-detail-stats-job-title"
              >
                {jobTitle}
              </p>
            ) : null}
            <div className="tm-relative tm-min-h-[4.5rem]">
              {showInitialLoading ? (
                <Skeleton
                  variant="light"
                  width="100%"
                  height={48}
                  className="tm-block"
                />
              ) : summary && places.length > 0 ? (
                <Table
                  aria-label={JOB_DETAIL_STATS_COPY.tableAriaLabel}
                  className="tm-w-full tm-table-fixed tm-text-sm"
                >
                  <colgroup>
                    <col
                      data-testid="job-detail-stats-place-col"
                      className={showAdColumn ? 'tm-w-[20%]' : 'tm-w-[22%]'}
                    />
                    {showAdColumn ? (
                      <col
                        data-testid="job-detail-stats-advertisement-col"
                        className="tm-w-[20.8rem]"
                      />
                    ) : null}
                    <col className="tm-w-[20%]" />
                    <col />
                    <col />
                    <col />
                    <col
                      data-testid="job-detail-stats-response-rate-col"
                      className="tm-w-[12rem]"
                    />
                  </colgroup>
                  <TableHead>
                    <TableRow>
                      <TableHeader scope="col" className={HEADER_CELL_CLASS}>
                        {JOB_DETAIL_STATS_COPY.columns.place}
                      </TableHeader>
                      {showAdColumn ? (
                        <TableHeader scope="col" className={HEADER_CELL_CLASS}>
                          {JOB_DETAIL_STATS_COPY.columns.advertisement}
                        </TableHeader>
                      ) : null}
                      <TableHeader
                        scope="col"
                        className={cn(
                          HEADER_CELL_CLASS,
                          'tm-whitespace-nowrap',
                        )}
                      >
                        {JOB_DETAIL_STATS_COPY.columns.advertised}
                      </TableHeader>
                      <TableHeader
                        scope="col"
                        className={cn(HEADER_CELL_CLASS, 'tm-text-right')}
                      >
                        {JOB_DETAIL_STATS_COPY.columns.views}
                      </TableHeader>
                      <TableHeader
                        scope="col"
                        className={cn(HEADER_CELL_CLASS, 'tm-text-right')}
                      >
                        {JOB_DETAIL_STATS_COPY.columns.reactions}
                      </TableHeader>
                      <TableHeader
                        scope="col"
                        className={cn(
                          HEADER_CELL_CLASS,
                          'tm-text-right tm-whitespace-nowrap',
                        )}
                      >
                        {JOB_DETAIL_STATS_COPY.columns.reactionRate}
                      </TableHeader>
                      <TableHeader scope="col" className={HEADER_CELL_CLASS}>
                        <span className="tm-sr-only">
                          {JOB_DETAIL_STATS_COPY.columns.responseRateComparison}
                        </span>
                      </TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {places.map((place) => {
                      const runStatus = resolveJobDetailStatsPlaceStatus(
                        place,
                        now,
                      )

                      return (
                        <TableRow
                          key={place.id}
                          data-testid="job-detail-stats-place-row"
                        >
                          <TableCell className={BODY_CELL_CLASS}>
                            <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-2">
                              <JobPortalLogo
                                type={
                                  place.logoType ??
                                  jobPortalLogoTypeFromChannel(place.placeName)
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
                                  <Icon
                                    name="external-link"
                                    className="tm-text-base"
                                  />
                                </Link>
                              ) : null}
                            </span>
                          </TableCell>
                          {showAdColumn ? (
                            <TableCell
                              data-testid="job-detail-stats-place-advertisement"
                              className={cn(
                                BODY_CELL_CLASS,
                                'tm-truncate tm-text-sm tm-text-primary-default',
                              )}
                              title={place.advertisementTitle}
                            >
                              {place.advertisementTitle ?? '–'}
                            </TableCell>
                          ) : null}
                          <TableCell
                            className={cn(
                              BODY_CELL_CLASS,
                              'tm-text-13 tm-whitespace-nowrap tm-text-primary-default',
                            )}
                          >
                            <span className="tm-flex tm-flex-col tm-gap-0.5">
                              <span className="tm-tabular-nums tm-leading-tight">
                                {formatPlacePublishedRange(place, summary)}
                              </span>
                              {runStatus !== 'never' ? (
                                <span
                                  data-testid="job-detail-stats-place-status"
                                  className={cn(
                                    'tm-leading-tight',
                                    placeStatusToneClass(runStatus),
                                  )}
                                >
                                  {placeStatusLabel(runStatus)}
                                </span>
                              ) : null}
                            </span>
                          </TableCell>
                          <TableCell
                            className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}
                          >
                            {formatCount(place.views)}
                          </TableCell>
                          <TableCell
                            className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}
                          >
                            {formatCount(place.reactions)}
                          </TableCell>
                          <TableCell
                            className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}
                          >
                            {formatJobDetailStatsReactionRate(
                              place.views,
                              place.reactions,
                            )}
                          </TableCell>
                          <TableCell
                            data-testid="job-detail-stats-place-response-rate"
                            className={BODY_CELL_CLASS}
                          >
                            {place.responseRate ? (
                              <JobResponseRateBadge
                                status={place.responseRate.status}
                                responses={place.reactions}
                                views={place.views}
                                typicalMin={place.responseRate.typicalMin}
                                typicalMax={place.responseRate.typicalMax}
                                minViews={place.responseRate.minViews}
                                showInconclusive={
                                  place.responseRate.showInconclusive
                                }
                                placement="top-end"
                                portalContainerRef={contentRef}
                              />
                            ) : null}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    {tableTotals ? (
                      <TableRow data-testid="job-detail-stats-table-total">
                        <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0 tm-text-sm tm-font-semibold tm-text-primary-default">
                          {JOB_DETAIL_STATS_COPY.columns.total}
                        </TableCell>
                        {showAdColumn ? (
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                        ) : null}
                        <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                        <TableCell
                          className={cn(
                            'tm-px-2 tm-py-1.5 !tm-border-b-0 tm-font-semibold',
                            NUMERIC_CELL_CLASS,
                          )}
                        >
                          {formatCount(tableTotals.views)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'tm-px-2 tm-py-1.5 !tm-border-b-0 tm-font-semibold',
                            NUMERIC_CELL_CLASS,
                          )}
                        >
                          {formatCount(tableTotals.reactions)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'tm-px-2 tm-py-1.5 !tm-border-b-0 tm-font-semibold',
                            NUMERIC_CELL_CLASS,
                          )}
                        >
                          {formatJobDetailStatsReactionRate(
                            tableTotals.views,
                            tableTotals.reactions,
                          )}
                        </TableCell>
                        <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              ) : null}
              {isPeriodLoading && places.length > 0 && !showInitialLoading ? (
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

JobDetailStatsModalV3.displayName = 'JobDetailStatsModalV3'
