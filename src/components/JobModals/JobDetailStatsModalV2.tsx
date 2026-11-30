import { useState } from 'react'
import { cn } from '../../lib/cn'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Dropdown, DropdownBody, DropdownToggle } from '../Dropdown'
import { Icon } from '../Icon'
import { formatCount } from '../JobShared/formatCount'
import { JobPortalLogo, jobPortalLogoTypeFromChannel } from '../JobPortalLogo'
import { Link } from '../Link'
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalTitle,
  ModalTrigger,
} from '../Modal'
import { Option, OptionList } from '../OptionList'
import { Skeleton } from '../Skeleton'
import { Spinner } from '../Spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table'
import {
  JobDetailStatsChart,
  JobDetailStatsLegend,
  type JobDetailStatsHiddenSeries,
  type JobDetailStatsSeriesKey,
} from './JobDetailStatsChart'
import {
  hasMultipleJobDetailStatsAdvertisements,
  resolveJobDetailStatsPlaceAction,
  resolveJobDetailStatsPlaceStatus,
  type JobDetailStatsPlaceAction,
} from './jobDetailStatsAdvertisements'
import { JOB_DETAIL_STATS_COPY, JOB_DETAIL_STATS_PERIOD_LABELS } from './jobDetailStatsCopy'
import type { JobDetailStatsModalProps } from './JobDetailStatsModal'
import { JobDetailStatsPeriodHeader } from './JobDetailStatsPeriodHeader'
import {
  formatJobDetailStatsPublicationRange,
  formatJobDetailStatsReactionRate,
  sumJobDetailStatsPlaces,
  type JobDetailStatsPeriod,
  type JobDetailStatsPublicationRow,
  type JobDetailStatsSummary,
  type JobDetailStatsTimeSeriesPoint,
} from './jobDetailStatsPeriod'
import { JOB_MODAL_CLOSE_ARIA_LABEL } from './JobModalFrame'
import { placeStatusLabel, placeStatusToneClass } from './jobModalPlaces'

export interface JobDetailStatsModalV2Props extends JobDetailStatsModalProps {
  /**
   * Column "Název inzerátu". `undefined` (default) = automatic: shown only when the rows belong to
   * more than one advertisement of the job. Set explicitly to override.
   */
  showAdvertisementColumn?: boolean
  /** Reference "today" for the běží / brzy končí / ukončeno status. Defaults to `new Date()`. */
  today?: Date
  /** Row action for ended places ("Znovuvystavit"). Without a handler the action is not offered. */
  onRepublish?: (place: JobDetailStatsPublicationRow) => void
  /** Row action for running places ("Zvýraznit"). */
  onHighlight?: (place: JobDetailStatsPublicationRow) => void
  /** Row action for places ending soon ("Prodloužit"). */
  onExtend?: (place: JobDetailStatsPublicationRow) => void
}

const DEFAULT_HIDDEN_SERIES: JobDetailStatsHiddenSeries = {
  views: false,
  reactions: false,
}

const HEADER_CELL_CLASS = 'tm-px-2 tm-py-1.5 tm-text-13 tm-font-medium !tm-border-b-0'
const BODY_CELL_CLASS = 'tm-px-2 tm-py-1.5'
const NUMERIC_CELL_CLASS = 'tm-text-13 tm-tabular-nums tm-text-right tm-text-primary-default'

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

function PlaceActionMenu({
  place,
  action,
  onSelect,
}: {
  place: JobDetailStatsPublicationRow
  action: JobDetailStatsPlaceAction
  onSelect: () => void
}) {
  return (
    <Dropdown strategy="fixed" placement="bottom-end" className="tm-flex-none">
      <DropdownToggle
        variant="button-tertiary-circle"
        aria-label={`${JOB_DETAIL_STATS_COPY.actions.menuLabel}: ${place.placeName}`}
        data-testid="job-detail-stats-place-actions"
      >
        <Icon name="more-vertical" strokeWidth={2.5} />
      </DropdownToggle>
      <DropdownBody>
        <OptionList>
          <Option onClick={onSelect}>{JOB_DETAIL_STATS_COPY.actions[action]}</Option>
        </OptionList>
      </DropdownBody>
    </Dropdown>
  )
}

export function JobDetailStatsModalV2({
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
  onRepublish,
  onHighlight,
  onExtend,
  className,
}: JobDetailStatsModalV2Props) {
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
  const tableTotals = places.length > 0 ? sumJobDetailStatsPlaces(places) : null

  const hasMultipleAdvertisements = hasMultipleJobDetailStatsAdvertisements(places)
  const showAdColumn = showAdvertisementColumn ?? hasMultipleAdvertisements
  const rowActionHandlers: Record<
    JobDetailStatsPlaceAction,
    ((place: JobDetailStatsPublicationRow) => void) | undefined
  > = { republish: onRepublish, highlight: onHighlight, extend: onExtend }
  const showActionsColumn = Boolean(onRepublish || onHighlight || onExtend)
  const now = today ?? new Date()
  // The job title only labels a single-advertisement table; with several ads the column replaces it.
  const showJobTitle = Boolean(jobTitle) && !showAdColumn

  return (
    <Modal open={open} defaultOpen={defaultOpen} onOpenChange={handleOpenChange}>
      {trigger ? <ModalTrigger asChild>{trigger}</ModalTrigger> : null}
      <ModalContent
        // The extra "Název inzerátu" column needs more room than the 900px `wide` modal.
        size={showAdColumn ? 'full' : 'wide'}
        className={className}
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
                <Skeleton variant="light" width="100%" height={48} className="tm-block" />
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
                      <col data-testid="job-detail-stats-advertisement-col" className="tm-w-[20.8rem]" />
                    ) : null}
                    <col className="tm-w-[20%]" />
                    <col />
                    <col />
                    <col />
                    {showActionsColumn ? <col className="tm-w-16" /> : null}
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
                      <TableHeader scope="col" className={cn(HEADER_CELL_CLASS, 'tm-whitespace-nowrap')}>
                        {JOB_DETAIL_STATS_COPY.columns.advertised}
                      </TableHeader>
                      <TableHeader scope="col" className={cn(HEADER_CELL_CLASS, 'tm-text-right')}>
                        {JOB_DETAIL_STATS_COPY.columns.views}
                      </TableHeader>
                      <TableHeader scope="col" className={cn(HEADER_CELL_CLASS, 'tm-text-right')}>
                        {JOB_DETAIL_STATS_COPY.columns.reactions}
                      </TableHeader>
                      <TableHeader
                        scope="col"
                        className={cn(HEADER_CELL_CLASS, 'tm-text-right tm-whitespace-nowrap')}
                      >
                        {JOB_DETAIL_STATS_COPY.columns.reactionRate}
                      </TableHeader>
                      {showActionsColumn ? (
                        <TableHeader scope="col" className={cn(HEADER_CELL_CLASS, 'tm-text-right')}>
                          {JOB_DETAIL_STATS_COPY.columns.actions}
                        </TableHeader>
                      ) : null}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {places.map((place) => {
                      const runStatus = resolveJobDetailStatsPlaceStatus(place, now)
                      const action = resolveJobDetailStatsPlaceAction(runStatus)
                      const handler = action ? rowActionHandlers[action] : undefined

                      return (
                        <TableRow key={place.id} data-testid="job-detail-stats-place-row">
                          <TableCell className={BODY_CELL_CLASS}>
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
                                  className={cn('tm-leading-tight', placeStatusToneClass(runStatus))}
                                >
                                  {placeStatusLabel(runStatus)}
                                </span>
                              ) : null}
                            </span>
                          </TableCell>
                          <TableCell className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}>
                            {formatCount(place.views)}
                          </TableCell>
                          <TableCell className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}>
                            {formatCount(place.reactions)}
                          </TableCell>
                          <TableCell className={cn(BODY_CELL_CLASS, NUMERIC_CELL_CLASS)}>
                            {formatJobDetailStatsReactionRate(place.views, place.reactions)}
                          </TableCell>
                          {showActionsColumn ? (
                            <TableCell className={cn(BODY_CELL_CLASS, 'tm-text-right')}>
                              {action && handler ? (
                                <PlaceActionMenu
                                  place={place}
                                  action={action}
                                  onSelect={() => handler(place)}
                                />
                              ) : null}
                            </TableCell>
                          ) : null}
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
                          {formatJobDetailStatsReactionRate(tableTotals.views, tableTotals.reactions)}
                        </TableCell>
                        {showActionsColumn ? (
                          <TableCell className="tm-px-2 tm-py-1.5 !tm-border-b-0" />
                        ) : null}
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

JobDetailStatsModalV2.displayName = 'JobDetailStatsModalV2'
