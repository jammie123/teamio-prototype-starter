import { useId, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Checkbox } from '../Checkbox'
import { Divider } from '../Divider'
import { formatPublicationRange } from '../JobShared/advertisementSummary'
import { JobPortalLogo, jobPortalLogoTypeFromChannel } from '../JobPortalLogo'
import { Link } from '../Link'
import type { ModalProps } from '../Modal'
import { Select } from '../Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table'
import { JobModalFrame } from './JobModalFrame'
import {
  JobPublicationCard,
  type JobPublicationCardService,
  type JobPublicationCardStatus,
} from './JobPublicationCard'
import { JOB_MODAL_COPY } from './jobModalCopy'
import {
  JOB_MODAL_EMPTY_VALUE,
  JOB_MODAL_PROLONG_DAYS,
  formatAdvertisedFrom,
  formatNewPeriod,
  formatPlaceCost,
  placeStatusLabel,
  placeStatusToneClass,
  resolvePlaceRunStatus,
  resolveProlongConfirmLabel,
  sortPlacesByOldestAdvertised,
} from './jobModalPlaces'
import { formatPlacesSummary, formatProlongSummary, summarizeSelectedPlaces } from './jobModalSummary'
import type {
  JobModalAdvertisementSection,
  JobModalCreditAccount,
  JobModalPlaceHighlightType,
  JobModalPublicationPlace,
} from './types'

export type JobModalPlacesTableVariant =
  | 'default'
  | 'unpublish'
  | 'prolong'
  | 'prolongV2'
  | 'prolongV3'
  | 'prolongV4'
  | 'prolongV5'

/** Fixed widths so stacked advertisement tables keep the same column grid. */
const PLACE_COLUMN_CLASS = {
  select: 'tm-w-10',
  advertisement: 'tm-w-56',
  /** Fits "Prace.cz a Práce za rohem" at 14px plus logo, gap and cell padding. */
  name: 'tm-w-[14.5rem]',
  advertised: 'tm-w-48',
  /** Fits "22.12 – 20.1.2027" at 14px plus cell padding. */
  newPeriod: 'tm-w-[14rem]',
  cost: 'tm-w-40',
} as const

export interface JobModalActionPlacesProps extends StyleProps {
  open?: ModalProps['open']
  defaultOpen?: ModalProps['defaultOpen']
  onOpenChange?: ModalProps['onOpenChange']
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  trigger?: ReactNode
  places?: JobModalPublicationPlace[]
  advertisementSections?: JobModalAdvertisementSection[]
  additionalPlaces?: JobModalPublicationPlace[]
  additionalPlacesLabel?: string
  additionalPlacesHideLabel?: string
  selectedPlaceIds?: string[]
  defaultSelectedPlaceIds?: string[]
  onSelectedPlaceIdsChange?: (ids: string[]) => void
  onConfirm?: (selectedPlaceIds: string[]) => void
  hideCostColumn?: boolean
  placesTableVariant?: JobModalPlacesTableVariant
  /** Optional credit account options rendered as a Select below the perex. */
  creditAccounts?: JobModalCreditAccount[]
  creditAccountLabel?: string
  selectedCreditAccountId?: string
  defaultCreditAccountId?: string
  onCreditAccountChange?: (accountId: string) => void
  /**
   * Several advertisements in one modal: renders a single merged table with an
   * "Název inzerátu" column, a wider modal, and only places that ever ran
   * (no "show additional places" toggle). The `unpublish` variant additionally
   * lists only live places (running / ending soon), with or without this flag.
   */
  isMultipleAdvertisements?: boolean
}

/** Modal width for the multi-advertisement mode (default `wide` 900px + 20 %). */
const MULTIPLE_ADVERTISEMENTS_MODAL_CLASS = '!tm-max-w-[1080px]'

function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
}

function resolveSections(
  places: JobModalPublicationPlace[],
  additionalPlaces: JobModalPublicationPlace[],
  advertisementSections?: JobModalAdvertisementSection[],
): JobModalAdvertisementSection[] {
  if (advertisementSections && advertisementSections.length > 0) {
    return advertisementSections
  }

  return [
    {
      advertisement: { id: '', title: '', createdAt: '' },
      places,
      additionalPlaces,
    },
  ]
}

/**
 * Which places a variant lists:
 * - unpublish: only places that are live (running / ending soon), there is nothing to end otherwise;
 * - multi-advertisement mode: only places that ever ran (running, ending soon, ended).
 */
function resolvePlaceFilter(
  placesTableVariant: JobModalPlacesTableVariant,
  isMultipleAdvertisements: boolean,
): ((place: JobModalPublicationPlace) => boolean) | undefined {
  if (placesTableVariant === 'unpublish') {
    return (place) => {
      const status = resolvePlaceRunStatus(place)
      return status === 'running' || status === 'endingSoon'
    }
  }

  if (isMultipleAdvertisements) {
    return (place) => resolvePlaceRunStatus(place) !== 'never'
  }

  return undefined
}

function filterSections(
  sections: JobModalAdvertisementSection[],
  filter: (place: JobModalPublicationPlace) => boolean,
  dropAdditionalPlaces: boolean,
): JobModalAdvertisementSection[] {
  return sections.map((section) => ({
    ...section,
    places: section.places.filter(filter),
    additionalPlaces: dropAdditionalPlaces ? undefined : section.additionalPlaces?.filter(filter),
  }))
}

function HighlightIcon({ type }: { type: JobModalPlaceHighlightType }) {
  const commonProps = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className: 'tm-shrink-0 tm-text-link-default',
  }

  switch (type) {
    case 'topovani':
      return (
        <svg {...commonProps}>
          <path d="M5 4h14M12 20V8M7 13l5-5 5 5" />
        </svg>
      )
    case 'jobstip':
      return (
        <svg {...commonProps}>
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
        </svg>
      )
    case 'lokality':
      return (
        <svg {...commonProps}>
          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      )
    case 'logo':
      return (
        <svg {...commonProps}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      )
    case 'facebook':
      return (
        <svg {...commonProps}>
          <path d="M3 10v4h4l8 4V6L7 10H3zM18 9a4 4 0 0 1 0 6" />
        </svg>
      )
  }
}

function PlaceRow({
  place,
  selectedIds,
  onToggle,
  hideCostColumn = false,
  placesTableVariant = 'default',
  advertisementTitle,
  showAdvertisementColumn = false,
  isLast = false,
}: {
  place: JobModalPublicationPlace
  selectedIds: string[]
  onToggle: (id: string) => void
  hideCostColumn?: boolean
  placesTableVariant?: JobModalPlacesTableVariant
  advertisementTitle?: string
  showAdvertisementColumn?: boolean
  isLast?: boolean
}) {
  const logoType = place.logoType ?? jobPortalLogoTypeFromChannel(place.name)
  const cost = formatPlaceCost(place)
  const checked = selectedIds.includes(place.id)
  const isProlong =
    placesTableVariant === 'prolong' ||
    placesTableVariant === 'prolongV2' ||
    placesTableVariant === 'prolongV3' ||
    placesTableVariant === 'prolongV4'
  const isProlongV2 = placesTableVariant === 'prolongV2' || placesTableVariant === 'prolongV4'
  const isProlongV4 = placesTableVariant === 'prolongV4'
  const isCardOnly = placesTableVariant === 'prolongV3'
  const showAdvertisedFrom = placesTableVariant !== 'default'
  const runStatus = resolvePlaceRunStatus(place)
  const showStatus = showAdvertisedFrom && runStatus !== 'never'
  const newPeriod = isProlong ? formatNewPeriod(place) : undefined
  const highlights = isProlongV2 || isCardOnly ? (place.highlights ?? []) : []
  const hasHighlights = highlights.length > 0
  const [highlightsExpanded, setHighlightsExpanded] = useState(false)
  const showHighlights = hasHighlights && highlightsExpanded
  const cellClass = isCardOnly
    ? 'tm-border-b-0 !tm-p-0'
    : cn(
        'tm-border-b-0 !tm-p-0 md:tm-border-b md:!tm-px-2',
        isProlongV2 ? 'md:!tm-py-3' : 'md:!tm-py-1.5',
        (isLast || showHighlights) && '!tm-border-b-0',
      )
  const mobileFieldCellClass = isCardOnly
    ? 'tm-order-3 tm-col-span-2 tm-grid tm-grid-cols-[8rem_minmax(0,1fr)] md:tm-grid-cols-[7rem_minmax(0,1fr)] tm-items-start tm-gap-x-2'
    : 'tm-order-3 tm-col-span-2 tm-grid tm-grid-cols-[7rem_minmax(0,1fr)] tm-items-start tm-gap-x-2 md:tm-order-none md:tm-table-cell'
  const mobileFieldLabelClass = isCardOnly
    ? 'tm-text-sm tm-font-normal tm-text-secondary-default md:tm-text-13'
    : 'tm-text-13 tm-font-normal tm-text-secondary-default md:tm-hidden'
  const valueTextClass = isCardOnly ? 'tm-text-base md:tm-text-sm' : 'tm-text-sm'
  const totalColumns =
    3 + (showAdvertisementColumn ? 1 : 0) + (isProlong ? 1 : 0) + (hideCostColumn ? 0 : 1)

  if (isCardOnly) {
    return (
      <TableBody
        data-testid="job-modal-place-card"
        className="tm-mt-4 tm-flex tm-flex-col tm-gap-4 tm-rounded-lg tm-border tm-border-solid tm-border-secondary tm-p-5"
      >
        <TableRow
          data-testid="job-modal-place-row"
          className="tm-flex tm-w-full tm-cursor-pointer tm-flex-col tm-gap-5"
          onClick={() => onToggle(place.id)}
        >
          <TableCell className="tm-flex tm-items-start tm-justify-between tm-gap-4 tm-border-b-0 !tm-p-0">
            <span className="tm-flex tm-min-w-0 tm-flex-wrap tm-items-center tm-gap-x-3 tm-gap-y-2">
              <JobPortalLogo
                data-testid="job-modal-place-logo"
                type={logoType}
                title=""
                className="tm-size-8 tm-shrink-0"
              />
              <span
                data-testid="job-modal-place-name"
                className="tm-min-w-0 tm-truncate tm-text-lg tm-font-semibold tm-leading-tight tm-text-primary-default"
              >
                {place.name}
              </span>
              {showStatus ? (
                <span
                  data-testid="job-modal-place-status"
                  className={cn(
                    'tm-text-base tm-font-medium tm-leading-normal md:tm-text-sm',
                    placeStatusToneClass(runStatus),
                  )}
                >
                  {placeStatusLabel(runStatus, place)}
                </span>
              ) : null}
            </span>
            <span className="tm-flex tm-shrink-0 tm-items-center tm-gap-4">
              {hideCostColumn ? null : (
                <span
                  data-testid="job-modal-place-cost"
                  className="tm-text-base tm-font-semibold tm-leading-normal tm-text-primary-default md:tm-text-sm"
                >
                  {cost || '–'}
                </span>
              )}
              <Checkbox
                data-testid="job-modal-place-checkbox"
                checked={checked}
                aria-label={place.name}
                onChange={() => onToggle(place.id)}
                onClick={(event) => event.stopPropagation()}
              />
            </span>
          </TableCell>
          <TableCell className="tm-flex tm-flex-col tm-gap-1 tm-border-b-0 !tm-p-0">
            {showAdvertisementColumn ? (
              <span className="tm-grid tm-grid-cols-[8rem_minmax(0,1fr)] tm-items-start tm-gap-x-4 md:tm-grid-cols-[7.5rem_minmax(0,1fr)]">
                <span className={mobileFieldLabelClass}>
                  {`${JOB_MODAL_COPY.columns.advertisementTitle}:`}
                </span>
                <span
                  data-testid="job-modal-place-advertisement-title"
                  title={advertisementTitle}
                  className="tm-block tm-min-w-0 tm-truncate tm-text-base tm-leading-normal tm-text-primary-default md:tm-text-sm"
                >
                  {advertisementTitle || JOB_MODAL_EMPTY_VALUE}
                </span>
              </span>
            ) : null}
            <span className="tm-grid tm-grid-cols-[8rem_minmax(0,1fr)] tm-items-start tm-gap-x-4 md:tm-grid-cols-[7.5rem_minmax(0,1fr)]">
              <span className={mobileFieldLabelClass}>
                {`${JOB_MODAL_COPY.columns.advertisedFrom}:`}
              </span>
              <span
                data-testid="job-modal-place-advertised-from"
                className="tm-text-base tm-tabular-nums tm-leading-normal tm-text-secondary-default md:tm-text-sm"
              >
                {formatAdvertisedFrom(place)}
              </span>
            </span>
            {newPeriod ? (
              <span className="tm-grid tm-grid-cols-[8rem_minmax(0,1fr)] tm-items-start tm-gap-x-4 md:tm-grid-cols-[7.5rem_minmax(0,1fr)]">
                <span className={mobileFieldLabelClass}>
                  {`${JOB_MODAL_COPY.columns.newPeriod}:`}
                </span>
                <span
                  data-testid="job-modal-place-new-period"
                  className="tm-flex tm-flex-wrap tm-items-baseline tm-gap-x-2 tm-gap-y-0.5"
                >
                  <span
                    data-testid="job-modal-place-new-period-range"
                    className="tm-text-base tm-font-normal tm-tabular-nums tm-leading-normal tm-text-secondary-default md:tm-text-sm"
                  >
                    {newPeriod.range}
                  </span>
                  <span
                    data-testid="job-modal-place-new-period-title"
                    className="tm-text-base tm-font-medium tm-leading-normal tm-text-primary-default md:tm-text-sm"
                  >
                    {newPeriod.title}
                  </span>
                </span>
              </span>
            ) : null}
          </TableCell>
          {hasHighlights ? (
            <TableCell
              data-testid="job-modal-place-highlights-actions"
              className="tm-border-b-0 !tm-p-0 tm-pt-0.5"
            >
              <Link
                variant="secondary"
                className="tm-text-sm md:tm-text-xs"
                data-testid="job-modal-place-highlights-toggle"
                aria-expanded={highlightsExpanded}
                onClick={(event) => {
                  event.stopPropagation()
                  setHighlightsExpanded((open) => !open)
                }}
              >
                {highlightsExpanded
                  ? JOB_MODAL_COPY.prolongV2.hideHighlightedServices
                  : JOB_MODAL_COPY.prolongV2.showHighlightedServices}
              </Link>
            </TableCell>
          ) : null}
        </TableRow>
        {showHighlights ? (
          <TableRow
            data-testid="job-modal-place-highlights-list"
            className="tm-flex tm-flex-wrap tm-gap-3"
          >
            {highlights.map((highlight, index) => {
              const item = typeof highlight === 'string' ? { type: highlight } : highlight
              const highlightCostParts: string[] = []
              if (item.priceLabel) {
                highlightCostParts.push(item.priceLabel)
              }
              if (item.credits != null) {
                highlightCostParts.push(`${item.credits} kreditů`)
              }
              const highlightCost = highlightCostParts.join(' · ')

              return (
                <TableCell
                  key={`${place.id}-highlight-${item.type}-${index}`}
                  data-testid="job-modal-place-highlight-row"
                  className="tm-inline-flex tm-items-center tm-rounded-lg tm-border-b-0 tm-bg-cover-light/50 !tm-px-3 !tm-py-2"
                >
                  <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-1.5 tm-text-sm tm-font-medium tm-whitespace-nowrap tm-text-primary-default">
                    <HighlightIcon type={item.type} />
                    <span>{JOB_MODAL_COPY.prolongV2.highlights[item.type]}</span>
                    {!hideCostColumn && highlightCost ? (
                      <span className="tm-font-normal tm-text-secondary-default">
                        {`· ${highlightCost}`}
                      </span>
                    ) : null}
                  </span>
                </TableCell>
              )
            })}
          </TableRow>
        ) : null}
      </TableBody>
    )
  }

  return (
    <TableBody
      className={
        isCardOnly
          ? 'tm-mt-3 tm-flex tm-flex-wrap tm-rounded-lg tm-border tm-border-solid tm-border-secondary tm-p-4'
          : 'tm-mt-3 tm-flex tm-flex-wrap tm-rounded-xl tm-border tm-border-solid tm-border-secondary tm-p-4 md:tm-mt-0 md:tm-table-row-group md:tm-rounded-none md:tm-border-0 md:tm-p-0'
      }
    >
      <TableRow
        data-testid="job-modal-place-row"
        className={
          isCardOnly
            ? 'tm-grid tm-w-full tm-cursor-pointer tm-grid-cols-[minmax(0,1fr)_auto] tm-items-center tm-gap-x-3 tm-gap-y-2.5'
            : 'tm-grid tm-w-full tm-cursor-pointer tm-grid-cols-[minmax(0,1fr)_auto] tm-items-center tm-gap-x-3 tm-gap-y-2.5 md:tm-table-row md:tm-w-auto'
        }
        onClick={() => onToggle(place.id)}
      >
        <TableCell
          className={cn(
            cellClass,
            isCardOnly ? 'tm-order-2 tm-w-auto' : 'tm-order-2 tm-w-auto md:tm-order-none md:tm-w-10',
          )}
        >
          <Checkbox
            checked={checked}
            aria-label={place.name}
            onChange={() => onToggle(place.id)}
            onClick={(event) => event.stopPropagation()}
          />
        </TableCell>
        <TableCell
          className={cn(
            cellClass,
            isCardOnly
              ? 'tm-order-1 tm-min-w-0 tm-w-auto'
              : 'tm-order-1 tm-min-w-0 tm-w-auto md:tm-order-none md:tm-w-[14.5rem]',
          )}
        >
          <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-2">
            <JobPortalLogo type={logoType} title="" className="tm-size-6 tm-shrink-0 md:tm-size-5" />
            <span
              className={cn(
                'tm-min-w-0 tm-truncate tm-font-semibold tm-leading-normal tm-text-primary-default',
                isCardOnly ? 'tm-text-base md:tm-text-sm' : 'tm-text-sm md:tm-font-medium',
              )}
            >
              {place.name}
            </span>
          </span>
        </TableCell>
        {showAdvertisementColumn ? (
          <TableCell
            className={cn(
              cellClass,
              mobileFieldCellClass,
              isCardOnly ? 'tm-w-auto' : 'tm-w-auto md:tm-w-56',
            )}
          >
            <span className={mobileFieldLabelClass}>
              {`${JOB_MODAL_COPY.columns.advertisementTitle}:`}
            </span>
            <span
              data-testid="job-modal-place-advertisement-title"
              title={advertisementTitle}
              className={cn(
                'tm-block tm-min-w-0 tm-truncate tm-leading-normal tm-text-primary-default',
                isCardOnly ? 'tm-text-base md:tm-text-sm' : 'tm-text-base',
              )}
            >
              {advertisementTitle || JOB_MODAL_EMPTY_VALUE}
            </span>
          </TableCell>
        ) : null}
        <TableCell
          className={cn(
            cellClass,
            mobileFieldCellClass,
            valueTextClass,
            'tm-w-auto tm-leading-normal tm-text-secondary-default',
            !isCardOnly && 'md:tm-w-48 md:tm-whitespace-nowrap',
          )}
        >
          <span className={mobileFieldLabelClass}>
            {`${showAdvertisedFrom ? JOB_MODAL_COPY.columns.advertisedFrom : JOB_MODAL_COPY.columns.publication}:`}
          </span>
          <span
            className={cn(
              'tm-flex tm-flex-wrap tm-items-baseline tm-gap-x-2 tm-gap-y-0.5',
              !isCardOnly && 'md:tm-flex-col md:tm-gap-0.5',
            )}
          >
            <span
              data-testid={showAdvertisedFrom ? 'job-modal-place-advertised-from' : undefined}
              className="tm-tabular-nums tm-leading-normal"
            >
              {showAdvertisedFrom
                ? formatAdvertisedFrom(place)
                : formatPublicationRange(place.startDate ?? '', place.endDate)}
            </span>
            {showStatus ? (
              <span
                data-testid="job-modal-place-status"
                className={cn(
                  valueTextClass,
                  'tm-font-medium tm-leading-normal',
                  placeStatusToneClass(runStatus),
                )}
              >
                {placeStatusLabel(runStatus, place)}
              </span>
            ) : null}
          </span>
        </TableCell>
        {isProlong && newPeriod ? (
          <TableCell
            className={cn(
              cellClass,
              mobileFieldCellClass,
              isCardOnly ? 'tm-w-auto' : 'tm-w-auto md:tm-w-[14rem]',
            )}
          >
            <span className={mobileFieldLabelClass}>
              {`${JOB_MODAL_COPY.columns.newPeriod}:`}
            </span>
            <span
              data-testid="job-modal-place-new-period"
              className={cn(
                'tm-flex tm-flex-wrap tm-items-baseline tm-gap-x-2 tm-gap-y-0.5',
                !isCardOnly && 'md:tm-flex-col md:tm-gap-0.5',
              )}
            >
              <span
                className={cn(
                  valueTextClass,
                  'tm-font-normal tm-tabular-nums tm-leading-normal tm-text-secondary-default',
                )}
              >
                {newPeriod.range}
              </span>
              <span
                className={cn(
                  valueTextClass,
                  'tm-font-medium tm-leading-normal tm-text-primary-default',
                )}
              >
                {newPeriod.title}
              </span>
            </span>
          </TableCell>
        ) : null}
        {hideCostColumn ? null : (
          <TableCell
            className={cn(
              cellClass,
              mobileFieldCellClass,
              valueTextClass,
              'tm-w-auto tm-font-normal tm-leading-normal tm-text-primary-default',
              !isCardOnly && 'md:tm-w-40',
            )}
          >
            <span className={mobileFieldLabelClass}>{`${JOB_MODAL_COPY.columns.cost}:`}</span>
            <span className="tm-flex tm-flex-col tm-items-start">
              <span
                className={cn(
                  valueTextClass,
                  'tm-font-normal tm-leading-normal tm-text-primary-default',
                )}
              >
                {cost || '–'}
              </span>
              {hasHighlights ? (
                <Link
                  variant="secondary"
                  className={isCardOnly ? 'tm-text-sm md:tm-text-xs' : 'tm-text-xs'}
                  data-testid="job-modal-place-highlights-toggle"
                  aria-expanded={highlightsExpanded}
                  onClick={(event) => {
                    event.stopPropagation()
                    setHighlightsExpanded((open) => !open)
                  }}
                >
                  {highlightsExpanded
                    ? JOB_MODAL_COPY.prolongV2.hideHighlightedServices
                    : JOB_MODAL_COPY.prolongV2.showHighlightedServices}
                </Link>
              ) : null}
            </span>
          </TableCell>
        )}
      </TableRow>
      {showHighlights ? (
        isProlongV4 ? (
          <TableRow
            data-testid="job-modal-place-highlights-list"
            className="tm-mt-2 tm-w-full md:tm-mt-0 md:tm-table-row"
          >
            <TableCell
              className={cn(
                'tm-hidden md:tm-table-cell md:tm-border-b md:!tm-px-2 md:!tm-py-2',
                isLast && '!tm-border-b-0',
                PLACE_COLUMN_CLASS.select,
              )}
            />
            <TableCell
              colSpan={totalColumns - 1}
              className={cn(
                'tm-block tm-border-b-0 !tm-p-0 md:tm-table-cell md:tm-border-b md:!tm-px-2 md:!tm-pb-3 md:!tm-pt-1',
                isLast && '!tm-border-b-0',
              )}
            >
              <div className="tm-flex tm-flex-wrap tm-gap-2">
                {highlights.map((highlight, index) => {
                  const item = typeof highlight === 'string' ? { type: highlight } : highlight
                  const highlightCostParts: string[] = []
                  if (item.priceLabel) {
                    highlightCostParts.push(item.priceLabel)
                  }
                  if (item.credits != null) {
                    highlightCostParts.push(`${item.credits} kreditů`)
                  }
                  const highlightCost = highlightCostParts.join(' · ')

                  return (
                    <span
                      key={`${place.id}-highlight-${item.type}-${index}`}
                      data-testid="job-modal-place-highlight-row"
                      className="tm-inline-flex tm-items-center tm-rounded-lg tm-bg-cover-light/50 tm-px-3 tm-py-2"
                    >
                      <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-1.5 tm-text-sm tm-font-medium tm-whitespace-nowrap tm-text-primary-default">
                        <HighlightIcon type={item.type} />
                        <span>{JOB_MODAL_COPY.prolongV2.highlights[item.type]}</span>
                        {!hideCostColumn && highlightCost ? (
                          <span className="tm-font-normal tm-text-secondary-default">
                            {`· ${highlightCost}`}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  )
                })}
              </div>
            </TableCell>
          </TableRow>
        ) : (
          highlights.map((highlight, index) => {
            const item = typeof highlight === 'string' ? { type: highlight } : highlight
            const isLastHighlight = index === highlights.length - 1
            const subRowCellClass = isCardOnly
              ? 'tm-border-b-0 tm-bg-transparent !tm-p-0'
              : cn(
                  'tm-border-b-0 tm-bg-transparent tm-p-0 md:tm-border-b md:tm-bg-cover-light/50 md:tm-px-2 md:tm-py-1',
                  (!isLastHighlight || isLast) && '!tm-border-b-0',
                )
            const highlightCostParts: string[] = []
            if (item.priceLabel) {
              highlightCostParts.push(item.priceLabel)
            }
            if (item.credits != null) {
              highlightCostParts.push(`${item.credits} kreditů`)
            }
            const highlightCost = highlightCostParts.join(' · ')
            const labelColSpan = totalColumns - 1 - (hideCostColumn ? 0 : 1)

            if (isCardOnly) {
              return (
                <TableRow
                  key={`${place.id}-highlight-${item.type}-${index}`}
                  data-testid="job-modal-place-highlight-row"
                  className="tm-mr-1.5 tm-mt-2 tm-inline-flex tm-items-center tm-rounded-lg tm-bg-cover-light/50 tm-px-3 tm-py-2"
                >
                  <TableCell className={cn(subRowCellClass, 'tm-contents')}>
                    <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-1.5 tm-text-sm tm-font-medium tm-whitespace-nowrap tm-text-primary-default">
                      <HighlightIcon type={item.type} />
                      <span>{JOB_MODAL_COPY.prolongV2.highlights[item.type]}</span>
                      {!hideCostColumn && highlightCost ? (
                        <span className="tm-font-normal tm-text-secondary-default">
                          {`· ${highlightCost}`}
                        </span>
                      ) : null}
                    </span>
                  </TableCell>
                </TableRow>
              )
            }

            return (
              <TableRow
                key={`${place.id}-highlight-${item.type}-${index}`}
                data-testid="job-modal-place-highlight-row"
                className="tm-mr-1.5 tm-mt-1.5 tm-inline-flex tm-items-center tm-rounded-md tm-bg-cover-light/50 tm-p-3 md:tm-m-0 md:tm-table-row md:tm-rounded-none"
              >
                <TableCell className={cn(subRowCellClass, 'tm-hidden md:tm-table-cell', PLACE_COLUMN_CLASS.select)} />
                <TableCell
                  colSpan={labelColSpan}
                  className={cn(subRowCellClass, 'tm-contents md:tm-table-cell')}
                >
                  <span className="tm-inline-flex tm-min-w-0 tm-items-center tm-gap-1.5 tm-text-sm tm-font-medium tm-whitespace-nowrap tm-text-primary-default md:tm-gap-2 md:tm-pl-3.5 md:tm-font-normal">
                    <HighlightIcon type={item.type} />
                    <span>{JOB_MODAL_COPY.prolongV2.highlights[item.type]}</span>
                  </span>
                </TableCell>
                {hideCostColumn ? null : (
                  <TableCell
                    className={cn(
                      subRowCellClass,
                      'tm-hidden md:tm-table-cell',
                      PLACE_COLUMN_CLASS.cost,
                      'tm-text-sm tm-font-normal tm-leading-normal tm-text-primary-default',
                    )}
                  >
                    {highlightCost || JOB_MODAL_EMPTY_VALUE}
                  </TableCell>
                )}
              </TableRow>
            )
          })
        )
      ) : null}
    </TableBody>
  )
}

function PlacesTable({
  places,
  additionalPlaces = [],
  additionalOpen = false,
  selectedIds,
  onToggle,
  onToggleVisible,
  hideCostColumn = false,
  placesTableVariant = 'default',
  advertisementTitles,
}: {
  places: JobModalPublicationPlace[]
  additionalPlaces?: JobModalPublicationPlace[]
  additionalOpen?: boolean
  selectedIds: string[]
  onToggle: (id: string) => void
  onToggleVisible: (placeIds: string[]) => void
  hideCostColumn?: boolean
  placesTableVariant?: JobModalPlacesTableVariant
  /** When set, shows the "Název inzerátu" column (place object -> advertisement title). */
  advertisementTitles?: Map<JobModalPublicationPlace, string>
}) {
  const showAdvertisementColumn = advertisementTitles !== undefined
  const isProlong =
    placesTableVariant === 'prolong' ||
    placesTableVariant === 'prolongV2' ||
    placesTableVariant === 'prolongV3' ||
    placesTableVariant === 'prolongV4'
  const isProlongV2 = placesTableVariant === 'prolongV2' || placesTableVariant === 'prolongV4'
  const isCardOnly = placesTableVariant === 'prolongV3'
  const dateColumnLabel =
    placesTableVariant === 'default'
      ? JOB_MODAL_COPY.columns.publication
      : JOB_MODAL_COPY.columns.advertisedFrom
  const visiblePlaces =
    placesTableVariant === 'default' ? places : sortPlacesByOldestAdvertised(places)
  const visibleAdditionalPlaces =
    placesTableVariant === 'default' ? additionalPlaces : sortPlacesByOldestAdvertised(additionalPlaces)
  const renderedPlaces = additionalOpen
    ? [...visiblePlaces, ...visibleAdditionalPlaces]
    : visiblePlaces
  const lastPlaceId = renderedPlaces.at(-1)?.id
  const visibleIds = renderedPlaces.map((place) => place.id)
  const visibleSelectedCount = visibleIds.filter((id) => selectedIds.includes(id)).length
  const allVisibleSelected = visibleIds.length > 0 && visibleSelectedCount === visibleIds.length
  const someVisibleSelected = visibleSelectedCount > 0 && !allVisibleSelected
  const headerClass = cn(
    'tm-text-13 tm-font-medium !tm-border-b-0',
    !isCardOnly && (isProlongV2 ? 'md:tm-py-3' : 'md:tm-py-1.5'),
  )

  if (placesTableVariant === 'prolongV5') {
    return (
      <div data-testid="job-modal-places-cards" className="tm-flex tm-flex-col tm-gap-3">
        <label className="tm-inline-flex tm-w-fit tm-cursor-pointer tm-items-center tm-gap-2.5 tm-px-1 tm-text-sm tm-font-semibold tm-text-primary-default">
          <Checkbox
            checked={allVisibleSelected}
            indeterminate={someVisibleSelected}
            aria-label={JOB_MODAL_COPY.selectVisible}
            onChange={() => onToggleVisible(visibleIds)}
          />
          <span>{JOB_MODAL_COPY.selectVisible}</span>
        </label>
        {renderedPlaces.map((place) => {
          const runStatus = resolvePlaceRunStatus(place)
          const newPeriod = formatNewPeriod(place)
          const isPaused = runStatus === 'paused'
          const advertisementTitle = advertisementTitles?.get(place)
          const services: JobPublicationCardService[] = (place.highlights ?? []).map((item, idx) => {
            const type = typeof item === 'string' ? item : item.type
            const costParts: string[] = []
            if (typeof item !== 'string') {
              if (item.credits != null) {
                costParts.push(
                  item.credits === 1
                    ? '1 kredit'
                    : item.credits >= 2 && item.credits <= 4
                      ? `${item.credits} kredity`
                      : `${item.credits} kreditů`,
                )
              }
              if (item.priceLabel) {
                costParts.push(item.priceLabel)
              }
            }
            return {
              id: `${place.id}-${type}-${idx}`,
              label: JOB_MODAL_COPY.prolongV2.highlights[type],
              costLabel: costParts.length > 0 ? costParts.join(' · ') : undefined,
              icon: <HighlightIcon type={type} />,
            }
          })

          return (
            <JobPublicationCard
              key={place.id}
              name={place.name}
              showCheckbox
              checked={selectedIds.includes(place.id)}
              onCheckedChange={() => onToggle(place.id)}
              logo={place.logoType ?? jobPortalLogoTypeFromChannel(place.name)}
              status={runStatus === 'never' ? undefined : (runStatus as JobPublicationCardStatus)}
              statusLabel={runStatus === 'never' ? undefined : placeStatusLabel(runStatus, place)}
              description={advertisementTitle}
              advertisedDate={place.startDate?.trim() ? formatAdvertisedFrom(place) : undefined}
              newAdvertisedDate={newPeriod.range}
              newPeriodBadge={isPaused ? newPeriod.title : `+${JOB_MODAL_PROLONG_DAYS} dní`}
              credits={hideCostColumn || isPaused ? undefined : place.credits}
              money={
                hideCostColumn
                  ? undefined
                  : isPaused
                    ? 'zdarma'
                    : place.priceLabel
                      ? place.credits != null
                        ? `+ ${place.priceLabel}`
                        : place.priceLabel
                      : undefined
              }
              additionalServices={services.length > 0 ? services : undefined}
            />
          )
        })}
      </div>
    )
  }

  return (
    <Table
      data-testid="job-modal-places-table"
      className={
        isCardOnly
          ? 'tm-block tm-w-full tm-text-base'
          : 'tm-block tm-w-full tm-table-fixed tm-text-base md:tm-table'
      }
    >
      {isCardOnly ? null : (
        <colgroup className="tm-hidden md:tm-table-column-group">
          <col className={PLACE_COLUMN_CLASS.select} />
          <col className={PLACE_COLUMN_CLASS.name} />
          {showAdvertisementColumn ? <col className={PLACE_COLUMN_CLASS.advertisement} /> : null}
          <col className={PLACE_COLUMN_CLASS.advertised} />
          {isProlong ? <col className={PLACE_COLUMN_CLASS.newPeriod} /> : null}
          {hideCostColumn ? null : <col className={PLACE_COLUMN_CLASS.cost} />}
        </colgroup>
      )}
      <TableHead
        className={
          isCardOnly
            ? 'tm-block tm-rounded-lg'
            : 'tm-block tm-rounded-lg md:tm-table-header-group md:tm-rounded-none'
        }
      >
        <TableRow
          className={
            isCardOnly
              ? 'tm-flex tm-items-center tm-gap-3 tm-border tm-border-solid tm-border-transparent tm-px-4 tm-py-3'
              : 'tm-flex tm-items-center tm-gap-3 tm-border tm-border-solid tm-border-transparent tm-px-4 tm-py-3 md:tm-table-row md:tm-border-0 md:tm-p-0'
          }
        >
          <TableHeader
            className={cn(
              headerClass,
              isCardOnly
                ? 'tm-flex tm-w-full tm-flex-row-reverse tm-items-center tm-justify-between tm-gap-3 !tm-p-0'
                : 'tm-flex tm-w-full tm-flex-row-reverse tm-items-center tm-justify-between tm-gap-3 !tm-p-0 md:tm-table-cell md:tm-w-10 md:!tm-px-2',
            )}
          >
            <Checkbox
              checked={allVisibleSelected}
              indeterminate={someVisibleSelected}
              aria-label={JOB_MODAL_COPY.selectVisible}
              onChange={() => onToggleVisible(visibleIds)}
              onClick={(event) => event.stopPropagation()}
            />
            <span
              className={
                isCardOnly
                  ? 'tm-text-base tm-font-semibold tm-text-primary-default md:tm-text-sm'
                  : 'tm-text-sm tm-font-semibold tm-text-primary-default md:tm-hidden'
              }
            >
              {JOB_MODAL_COPY.selectVisible}
            </span>
          </TableHeader>
          {isCardOnly ? null : (
            <>
              <TableHeader className={cn(headerClass, 'tm-hidden md:tm-table-cell', PLACE_COLUMN_CLASS.name)}>
                {JOB_MODAL_COPY.columns.placeName}
              </TableHeader>
              {showAdvertisementColumn ? (
                <TableHeader
                  className={cn(
                    headerClass,
                    'tm-hidden md:tm-table-cell',
                    PLACE_COLUMN_CLASS.advertisement,
                  )}
                >
                  {JOB_MODAL_COPY.columns.advertisementTitle}
                </TableHeader>
              ) : null}
              <TableHeader
                className={cn(
                  headerClass,
                  'tm-hidden md:tm-table-cell',
                  PLACE_COLUMN_CLASS.advertised,
                  'tm-whitespace-nowrap',
                )}
              >
                {dateColumnLabel}
              </TableHeader>
              {isProlong ? (
                <TableHeader
                  className={cn(
                    headerClass,
                    'tm-hidden md:tm-table-cell',
                    PLACE_COLUMN_CLASS.newPeriod,
                    'tm-whitespace-nowrap',
                  )}
                >
                  {JOB_MODAL_COPY.columns.newPeriod}
                </TableHeader>
              ) : null}
              {hideCostColumn ? null : (
                <TableHeader className={cn(headerClass, 'tm-hidden md:tm-table-cell', PLACE_COLUMN_CLASS.cost)}>
                  {JOB_MODAL_COPY.columns.cost}
                </TableHeader>
              )}
            </>
          )}
        </TableRow>
      </TableHead>
      {visiblePlaces.map((place) => (
        <PlaceRow
          key={place.id}
          place={place}
          selectedIds={selectedIds}
          onToggle={onToggle}
          hideCostColumn={hideCostColumn}
          placesTableVariant={placesTableVariant}
          advertisementTitle={advertisementTitles?.get(place)}
          showAdvertisementColumn={showAdvertisementColumn}
          isLast={place.id === lastPlaceId}
        />
      ))}
      {additionalOpen
        ? visibleAdditionalPlaces.map((place) => (
            <PlaceRow
              key={place.id}
              place={place}
              selectedIds={selectedIds}
              onToggle={onToggle}
              hideCostColumn={hideCostColumn}
              placesTableVariant={placesTableVariant}
              advertisementTitle={advertisementTitles?.get(place)}
              showAdvertisementColumn={showAdvertisementColumn}
              isLast={place.id === lastPlaceId}
            />
          ))
        : null}
    </Table>
  )
}

export function JobModalActionPlaces({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  trigger,
  places = [],
  advertisementSections,
  additionalPlaces = [],
  additionalPlacesLabel = JOB_MODAL_COPY.prolong.showAdditionalPlaces,
  additionalPlacesHideLabel = JOB_MODAL_COPY.prolong.hideAdditionalPlaces,
  selectedPlaceIds,
  defaultSelectedPlaceIds,
  onSelectedPlaceIdsChange,
  onConfirm,
  hideCostColumn = false,
  placesTableVariant = 'default',
  creditAccounts,
  creditAccountLabel = JOB_MODAL_COPY.prolongV2.creditAccountLabel,
  selectedCreditAccountId,
  defaultCreditAccountId,
  onCreditAccountChange,
  isMultipleAdvertisements = false,
  className,
}: JobModalActionPlacesProps) {
  const creditAccountSelectId = useId()
  const resolvedSections = resolveSections(places, additionalPlaces, advertisementSections)
  const placeFilter = resolvePlaceFilter(placesTableVariant, isMultipleAdvertisements)
  const sections = placeFilter
    ? filterSections(resolvedSections, placeFilter, isMultipleAdvertisements)
    : resolvedSections
  const mergedPlaces = sections.flatMap((section) => section.places)
  const advertisementTitles = new Map<JobModalPublicationPlace, string>(
    sections.flatMap((section) =>
      section.places.map((place): [JobModalPublicationPlace, string] => [
        place,
        section.advertisement.title,
      ]),
    ),
  )
  const isControlled = selectedPlaceIds !== undefined
  const [uncontrolledIds, setUncontrolledIds] = useState(
    () => defaultSelectedPlaceIds ?? sections.flatMap((section) => section.places.map((place) => place.id)),
  )
  const isCreditAccountControlled = selectedCreditAccountId !== undefined
  const [uncontrolledCreditAccountId, setUncontrolledCreditAccountId] = useState(
    () => defaultCreditAccountId ?? creditAccounts?.[0]?.id ?? '',
  )
  const [openAdditionalBySection, setOpenAdditionalBySection] = useState<Record<string, boolean>>({})
  const selectedIds = isControlled ? selectedPlaceIds : uncontrolledIds
  const activeCreditAccountId = isCreditAccountControlled
    ? selectedCreditAccountId
    : uncontrolledCreditAccountId

  function handleCreditAccountChange(accountId: string) {
    if (!isCreditAccountControlled) {
      setUncontrolledCreditAccountId(accountId)
    }
    onCreditAccountChange?.(accountId)
  }

  function setSelectedIds(next: string[]) {
    if (!isControlled) {
      setUncontrolledIds(next)
    }
    onSelectedPlaceIdsChange?.(next)
  }

  function togglePlace(id: string) {
    setSelectedIds(toggleId(selectedIds, id))
  }

  const allPlaces = sections.flatMap((section) => [
    ...section.places,
    ...(section.additionalPlaces ?? []),
  ])
  const selectedPlaces = allPlaces.filter((place) => selectedIds.includes(place.id))
  const resolvedConfirmLabel =
    confirmLabel ??
    (placesTableVariant === 'prolong'
      ? resolveProlongConfirmLabel(selectedPlaces)
      : JOB_MODAL_COPY.unpublish.confirm)

  const showSummary = placesTableVariant !== 'unpublish'
  const summaryStats = showSummary ? summarizeSelectedPlaces(sections, selectedIds) : undefined
  const summary =
    showSummary && summaryStats
      ? placesTableVariant === 'prolongV2' ||
        placesTableVariant === 'prolongV3' ||
        placesTableVariant === 'prolongV4' ||
        placesTableVariant === 'prolongV5'
        ? formatProlongSummary({ ...summaryStats, hideCost: hideCostColumn })
        : formatPlacesSummary({ ...summaryStats, hideCost: hideCostColumn })
      : undefined

  function toggleVisiblePlaces(placeIds: string[]) {
    const allSelected = placeIds.length > 0 && placeIds.every((id) => selectedIds.includes(id))
    if (allSelected) {
      setSelectedIds(selectedIds.filter((id) => !placeIds.includes(id)))
      return
    }

    setSelectedIds([...new Set([...selectedIds, ...placeIds])])
  }

  return (
    <JobModalFrame
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={resolvedConfirmLabel}
      cancelLabel={cancelLabel}
      trigger={trigger}
      size="wide"
      confirmDisabled={selectedIds.length === 0}
      onConfirm={() => onConfirm?.(selectedIds)}
      footerEnd={
        showSummary ? <span data-testid="job-modal-places-summary">{summary}</span> : undefined
      }
      className={cn(isMultipleAdvertisements && MULTIPLE_ADVERTISEMENTS_MODAL_CLASS, className)}
    >
      {creditAccounts && creditAccounts.length > 0 ? (
        <div
          data-testid="job-modal-credit-account"
          className="tm-mb-2 tm-flex tm-w-full tm-shrink-0 tm-flex-col tm-gap-1 sm:tm-max-w-xs"
        >
          <label
            htmlFor={creditAccountSelectId}
            className="tm-text-sm tm-font-medium tm-text-primary-default"
          >
            {creditAccountLabel}
          </label>
          <Select
            id={creditAccountSelectId}
            value={activeCreditAccountId}
            onChange={(event) => handleCreditAccountChange(event.target.value)}
          >
            {creditAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.label}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      {isMultipleAdvertisements ? (
        <div
          data-testid="job-modal-advertisement-section"
          className="tm-flex tm-flex-col tm-gap-2"
        >
          <PlacesTable
            places={mergedPlaces}
            selectedIds={selectedIds}
            onToggle={togglePlace}
            onToggleVisible={toggleVisiblePlaces}
            hideCostColumn={hideCostColumn}
            placesTableVariant={placesTableVariant}
            advertisementTitles={advertisementTitles}
          />
        </div>
      ) : null}
      {(isMultipleAdvertisements ? [] : sections).map((section, index) => {
        const sectionKey = section.advertisement.id || `untitled-${index}`
        const extraPlaces = section.additionalPlaces ?? []
        const hasAdditionalPlaces = extraPlaces.length > 0
        const additionalOpen = Boolean(openAdditionalBySection[sectionKey])

        return (
          <div
            key={sectionKey}
            data-testid="job-modal-advertisement-section"
            className={cn('tm-flex tm-flex-col tm-gap-2', index > 0 && 'tm-pt-2')}
          >
            {section.advertisement.title ? (
              <h3
                data-testid="job-modal-advertisement-title"
                className="tm-m-0 tm-text-sm tm-font-semibold tm-text-primary-default"
              >
                {section.advertisement.title}
              </h3>
            ) : null}
            <PlacesTable
              places={section.places}
              additionalPlaces={extraPlaces}
              additionalOpen={additionalOpen}
              selectedIds={selectedIds}
              onToggle={togglePlace}
              onToggleVisible={toggleVisiblePlaces}
              hideCostColumn={hideCostColumn}
              placesTableVariant={placesTableVariant}
            />
            {hasAdditionalPlaces ? (
              <div
                data-testid="job-modal-additional-places"
                className="tm-flex tm-shrink-0 tm-items-center tm-gap-3 tm-py-1"
              >
                <Divider className="tm-min-w-0 tm-flex-1" />
                <Link
                  variant="secondary"
                  className="tm-shrink-0 tm-text-sm"
                  aria-expanded={additionalOpen}
                  onClick={() =>
                    setOpenAdditionalBySection((current) => ({
                      ...current,
                      [sectionKey]: !current[sectionKey],
                    }))
                  }
                >
                  {additionalOpen ? additionalPlacesHideLabel : additionalPlacesLabel}
                </Link>
                <Divider className="tm-min-w-0 tm-flex-1" />
              </div>
            ) : null}
          </div>
        )
      })}
    </JobModalFrame>
  )
}

JobModalActionPlaces.displayName = 'JobModalActionPlaces'
