import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Checkbox } from '../Checkbox'
import { Icon } from '../Icon'
import { JobPortalLogo, type JobPortalLogoType } from '../JobPortalLogo'

export type JobPublicationCardStatus = 'running' | 'endingSoon' | 'ended' | 'paused'

export interface JobPublicationCardService {
  id?: string
  label: string
  costLabel?: string
  icon?: ReactNode
}

export interface JobPublicationCardProps extends StyleProps {
  /** Portal name (required). */
  name: string
  /** Show leading selection checkbox. Defaults to `true` when `checked` or `onCheckedChange` is provided. */
  showCheckbox?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Portal logo key (rendered via `JobPortalLogo`) or a custom ReactNode. */
  logo?: JobPortalLogoType | ReactNode
  /** Advertisement run status matching `AdvertisementHeader` / `jobModalPlaces`. */
  status?: JobPublicationCardStatus
  /** Custom status pill text (e.g. `končí za 4 dny`, `Pauznutý 11.1.2026`). */
  statusLabel?: string
  /** Optional secondary description under the portal header. */
  description?: string
  /** Original advertised date range (`Inzerováno`). */
  advertisedDate?: string
  /** Label above `advertisedDate`. Defaults to `Inzerováno`. */
  advertisedDateLabel?: string
  /** New advertised date range (`Nové období`). */
  newAdvertisedDate?: string
  /** Label above `newAdvertisedDate`. Defaults to `Nové období`. */
  newAdvertisedDateLabel?: string
  /** Pill next to `newAdvertisedDate` (e.g. `+30 dní`). */
  newPeriodBadge?: string
  /** Credits cost (e.g. `8` -> `8 kreditů`, or a preformatted string). */
  credits?: number | string
  /** Money cost (e.g. `+ 990 Kč` or `990 Kč`). */
  money?: string
  /** Additional services rendered as pills in the bottom row. */
  additionalServices?: JobPublicationCardService[]
  /** Optional expandable details content toggled by the details button. */
  detailsContent?: ReactNode
  /** Initial expanded state for details toggle. Defaults to `true`. */
  defaultDetailsExpanded?: boolean
  /** Show the details toggle button even without `detailsContent`. */
  showDetailsToggle?: boolean
}

const DEFAULT_STATUS_LABEL: Record<JobPublicationCardStatus, string> = {
  running: 'běží',
  endingSoon: 'brzy končí',
  ended: 'ukončeno',
  paused: 'Pauznutý',
}

const STATUS_PILL_CLASS: Record<JobPublicationCardStatus, string> = {
  running: 'tm-bg-emotion-success-background tm-text-emotion-success-emphasis',
  endingSoon: 'tm-bg-emotion-warning-background tm-text-emotion-warning-emphasis',
  ended: 'tm-bg-secondary-hover tm-text-secondary-default',
  paused: 'tm-bg-[#EDD8F3] tm-text-[#4A1A5C]',
}

function StatusPillIcon({ status }: { status: JobPublicationCardStatus }) {
  if (status === 'running') {
    return (
      <span
        aria-hidden
        className="tm-inline-block tm-size-[7px] tm-shrink-0 tm-rounded-full tm-bg-emotion-success-emphasis"
      />
    )
  }

  if (status === 'endingSoon') {
    return <Icon name="clock" size={13} aria-hidden className="tm-shrink-0" />
  }

  if (status === 'ended') {
    return (
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="tm-shrink-0"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </svg>
    )
  }

  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="tm-shrink-0"
    >
      <rect x="14" y="4" width="4" height="16" rx="1" />
      <rect x="6" y="4" width="4" height="16" rx="1" />
    </svg>
  )
}

function formatCreditsLabel(credits: number | string) {
  if (typeof credits === 'string') {
    return credits
  }

  if (credits === 1) {
    return '1 kredit'
  }

  if (credits >= 2 && credits <= 4) {
    return `${credits} kredity`
  }

  return `${credits} kreditů`
}

function isPortalLogoType(value: JobPortalLogoType | ReactNode): value is JobPortalLogoType {
  return typeof value === 'string'
}

export function JobPublicationCard({
  name,
  showCheckbox,
  checked = false,
  onCheckedChange,
  logo,
  status,
  statusLabel,
  description,
  advertisedDate,
  advertisedDateLabel = 'Inzerováno',
  newAdvertisedDate,
  newAdvertisedDateLabel = 'Nové období',
  newPeriodBadge,
  credits,
  money,
  additionalServices,
  detailsContent,
  defaultDetailsExpanded = true,
  showDetailsToggle = false,
  className,
}: JobPublicationCardProps) {
  const [detailsExpanded, setDetailsExpanded] = useState(defaultDetailsExpanded)
  const hasCheckbox = showCheckbox ?? (onCheckedChange !== undefined || checked)
  const isInteractive = hasCheckbox && onCheckedChange !== undefined
  const hasCredits = credits !== undefined && credits !== ''
  const hasMoney = Boolean(money)
  const hasCost = hasCredits || hasMoney
  const hasDates = Boolean(advertisedDate) || Boolean(newAdvertisedDate)
  const services = additionalServices ?? []
  const hasServices = services.length > 0
  const hasToggle = showDetailsToggle || Boolean(detailsContent)
  const showBottomRow = hasServices || hasToggle
  const resolvedStatusLabel = status ? (statusLabel ?? DEFAULT_STATUS_LABEL[status]) : undefined

  const handleToggle = () => {
    if (isInteractive) {
      onCheckedChange(!checked)
    }
  }

  return (
    <div
      data-testid="job-publication-card"
      data-status={status}
      data-checked={hasCheckbox ? String(checked) : undefined}
      onClick={isInteractive ? handleToggle : undefined}
      className={cn(
        'tm-flex tm-w-full tm-flex-col tm-gap-3 tm-rounded-lg tm-border tm-border-solid tm-p-4 tm-transition-colors',
        checked
          ? 'tm-border-action-primary-default tm-bg-emotion-informative-background'
          : 'tm-border-secondary tm-bg-primary-default',
        isInteractive && 'tm-cursor-pointer',
        className,
      )}
    >
      <div className="tm-flex tm-flex-wrap tm-items-center tm-gap-x-4 tm-gap-y-2">
        {hasCheckbox ? (
          <Checkbox
            data-testid="job-publication-card-checkbox"
            checked={checked}
            aria-label={`Vybrat ${name}`}
            onChange={(event) => onCheckedChange?.(event.target.checked)}
            onClick={(event) => event.stopPropagation()}
            className="tm-shrink-0"
          />
        ) : null}

        {logo !== undefined && logo !== null ? (
          <span
            data-testid="job-publication-card-logo"
            className="tm-flex tm-size-10 tm-shrink-0 tm-items-center tm-justify-center tm-overflow-hidden tm-rounded-lg tm-bg-primary-default"
          >
            {isPortalLogoType(logo) ? (
              <JobPortalLogo type={logo} title="" className="tm-size-8" />
            ) : (
              logo
            )}
          </span>
        ) : null}

        <div className="tm-flex tm-min-w-0 tm-flex-wrap tm-items-center tm-gap-x-3 tm-gap-y-1">
          <span
            data-testid="job-publication-card-name"
            className="tm-text-lg tm-font-semibold tm-leading-tight tm-text-primary-default"
          >
            {name}
          </span>

          {status && resolvedStatusLabel ? (
            <span
              data-testid="job-publication-card-status"
              data-status={status}
              className={cn(
                'tm-inline-flex tm-items-center tm-gap-1.5 tm-whitespace-nowrap tm-rounded-full tm-px-2.5 tm-py-1.5 tm-text-13 tm-font-semibold tm-leading-none',
                STATUS_PILL_CLASS[status],
              )}
            >
              <StatusPillIcon status={status} />
              <span>{resolvedStatusLabel}</span>
            </span>
          ) : null}
        </div>

        <div className="tm-flex-1" />

        {hasCost ? (
          <div
            data-testid="job-publication-card-cost"
            className="tm-shrink-0 tm-text-right tm-leading-tight"
          >
            {hasCredits ? (
              <div
                data-testid="job-publication-card-credits"
                className="tm-text-base tm-font-semibold tm-tabular-nums tm-text-primary-default"
              >
                {formatCreditsLabel(credits)}
              </div>
            ) : null}
            {hasMoney ? (
              <div
                data-testid="job-publication-card-money"
                className={cn(
                  'tm-tabular-nums',
                  hasCredits
                    ? 'tm-text-13 tm-text-secondary-default'
                    : 'tm-text-base tm-font-semibold tm-text-primary-default',
                )}
              >
                {money}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {description ? (
        <p
          data-testid="job-publication-card-description"
          className={cn(
            'tm-m-0 tm-text-sm tm-text-secondary-default',
            hasCheckbox && 'tm-pl-9',
          )}
        >
          {description}
        </p>
      ) : null}

      {hasDates ? (
        <div
          data-testid="job-publication-card-dates"
          className={cn(
            'tm-flex tm-flex-wrap tm-items-stretch tm-gap-x-8 tm-gap-y-3',
            hasCheckbox && 'tm-pl-9',
          )}
        >
          {advertisedDate ? (
            <div className="tm-flex tm-flex-col tm-gap-0.5">
              <span className="tm-text-13 tm-text-secondary-default">{advertisedDateLabel}</span>
              <span
                data-testid="job-publication-card-advertised-date"
                className="tm-text-base tm-leading-6 tm-tabular-nums tm-text-primary-default"
              >
                {advertisedDate}
              </span>
            </div>
          ) : null}

          {advertisedDate && newAdvertisedDate ? (
            <div
              aria-hidden
              className="tm-hidden tm-w-px tm-self-stretch tm-bg-secondary sm:tm-block"
            />
          ) : null}

          {newAdvertisedDate ? (
            <div className="tm-flex tm-flex-col tm-gap-0.5">
              <span className="tm-text-13 tm-text-secondary-default">{newAdvertisedDateLabel}</span>
              <div className="tm-flex tm-min-h-6 tm-flex-wrap tm-items-center tm-gap-3">
                <span
                  data-testid="job-publication-card-new-date"
                  className="tm-text-13 tm-font-medium tm-leading-6 tm-tabular-nums tm-text-primary-default"
                >
                  {newAdvertisedDate}
                </span>
                {newPeriodBadge ? (
                  <span
                    data-testid="job-publication-card-new-period-badge"
                    className="tm-inline-flex tm-h-[22px] tm-items-center tm-whitespace-nowrap tm-rounded-full tm-bg-action-selected-background tm-px-2.5 tm-text-13 tm-font-semibold tm-text-primary-default"
                  >
                    {newPeriodBadge}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {showBottomRow ? (
        <div
          data-testid="job-publication-card-services"
          className={cn(
            'tm-flex tm-flex-wrap tm-items-center tm-gap-2',
            hasCheckbox && 'tm-pl-9',
          )}
        >
          {services.map((service, index) => (
            <span
              key={service.id ?? `${service.label}-${index}`}
              data-testid="job-publication-card-service"
              className="tm-inline-flex tm-h-8 tm-items-center tm-gap-2 tm-whitespace-nowrap tm-rounded-full tm-border tm-border-solid tm-border-secondary tm-bg-primary-default tm-px-3 tm-text-sm tm-text-primary-default"
            >
              {service.icon ? <span className="tm-inline-flex tm-shrink-0">{service.icon}</span> : null}
              <span>{service.label}</span>
              {service.costLabel ? (
                <span className="tm-text-secondary-default">{`· ${service.costLabel}`}</span>
              ) : null}
            </span>
          ))}

          {hasToggle ? (
            <>
              <div className="tm-flex-1" />
              <button
                type="button"
                aria-expanded={detailsExpanded}
                data-testid="job-publication-card-details-toggle"
                onClick={(event) => {
                  event.stopPropagation()
                  setDetailsExpanded((prev) => !prev)
                }}
                className="tm-inline-flex tm-h-8 tm-cursor-pointer tm-items-center tm-gap-1 tm-rounded tm-border-0 tm-bg-transparent tm-px-2 tm-text-sm tm-font-medium tm-text-link-default hover:tm-underline"
              >
                <span>{detailsExpanded ? 'Skrýt detaily' : 'Zobrazit detaily'}</span>
                <Icon
                  name={detailsExpanded ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  aria-hidden
                />
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {detailsContent && detailsExpanded ? (
        <div
          data-testid="job-publication-card-details"
          className={cn(hasCheckbox && 'tm-pl-9')}
          onClick={(event) => event.stopPropagation()}
        >
          {detailsContent}
        </div>
      ) : null}
    </div>
  )
}

JobPublicationCard.displayName = 'JobPublicationCard'
