import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Icon } from '../Icon'
import type { AdvertisementTone } from './lib/advertisementModel'

export interface AdvertisementHeaderProps extends StyleProps {
  /** success = Běží, warning = Brzy končí / Expirováno před N dny, ended = Expirováno / Ukončené vystavování, neutral = Zatím nevystavený. */
  tone: AdvertisementTone
  /** Omitted (and not rendered) while the advertisement runs; the date is enough then. */
  label?: string
  /** From–to range next to the label (`1. 9. – 30. 9. 2026`). */
  dateInfo?: string
  /** Tinted warning background with 8px padding, 16px text and a clock icon (ending soon, expired up to 7 days ago). */
  highlighted?: boolean
}

const LABEL_CLASS: Record<AdvertisementTone, string> = {
  success: 'tm-text-emotion-success-emphasis',
  warning: 'tm-text-emotion-warning-emphasis',
  ended: 'tm-text-secondary-default',
  neutral: 'tm-text-secondary-default',
}

const LABEL_WEIGHT: Record<AdvertisementTone, string> = {
  success: 'tm-font-normal',
  warning: 'tm-font-semibold',
  ended: 'tm-font-medium',
  neutral: 'tm-font-medium',
}

const MOBILE_PILL_CLASS: Record<AdvertisementTone, string> = {
  success: 'tm-bg-emotion-success-background tm-text-emotion-success-emphasis',
  warning: 'tm-bg-emotion-warning-background tm-text-emotion-warning-emphasis',
  ended: 'tm-bg-emotion-danger-background tm-text-emotion-danger-emphasis',
  neutral: 'tm-bg-teamio-dark/5 tm-text-secondary-default',
}

const MOBILE_DOT_CLASS: Record<AdvertisementTone, string> = {
  success: 'tm-bg-emotion-success-active',
  warning: 'tm-bg-emotion-warning-active',
  ended: 'tm-bg-emotion-danger-active',
  neutral: 'tm-bg-secondary-default',
}

/**
 * Status of the advertisement: label in a tone color with an optional date beside it.
 * Running advertisements carry no label, so only the date is shown.
 */
export function AdvertisementHeader({
  tone,
  label,
  dateInfo,
  highlighted = false,
  className,
}: AdvertisementHeaderProps) {
  if (!label && !dateInfo) {
    return null
  }

  const isMobileOnlyRunningLabel = !label && tone === 'success'
  const effectiveLabel = label ?? (isMobileOnlyRunningLabel ? 'Běží' : undefined)
  const isEnded = tone === 'ended'
  const isMobileBar = isMobileOnlyRunningLabel || isEnded

  return (
    <div
      data-testid="job-card-advertisement-heading"
      data-tone={tone}
      data-highlighted={highlighted ? 'true' : undefined}
      className={cn(
        'tm-flex',
        'tm-w-full',
        'tm-min-w-0',
        'tm-flex-row',
        'tm-flex-wrap',
        'tm-items-center',
        'tm-justify-start',
        'tm-gap-2',
        'md:tm-items-baseline',
        'md:tm-gap-0',
        highlighted && ['tm-rounded', 'tm-p-2', 'tm-bg-emotion-warning-background'],
        isMobileOnlyRunningLabel && [
          'tm-rounded',
          'tm-p-2',
          'tm-bg-emotion-success-background',
          'md:tm-rounded-none',
          'md:tm-p-0',
          'md:tm-bg-transparent',
        ],
        isEnded && [
          'tm-rounded',
          'tm-p-2',
          'tm-bg-teamio-dark/5',
          'md:tm-rounded-none',
          'md:tm-p-0',
          'md:tm-bg-transparent',
        ],
        effectiveLabel &&
          dateInfo &&
          (isMobileOnlyRunningLabel
            ? 'tm-justify-between md:tm-justify-start'
            : 'tm-justify-between md:tm-justify-between'),
        'tm-whitespace-normal',
        highlighted
          ? 'tm-text-base'
          : isMobileBar
            ? 'tm-text-base md:tm-text-sm'
            : 'tm-text-sm',
        LABEL_CLASS[tone],
        className,
      )}
    >
      {effectiveLabel ? (
        <span
          className={cn(
            'tm-inline-flex tm-items-center',
            isMobileOnlyRunningLabel && 'md:tm-hidden',
            highlighted || isMobileBar
              ? 'tm-gap-1'
              : [
                  'tm-gap-1.5 tm-rounded-full tm-px-2.5 tm-py-1 md:tm-gap-1 md:tm-rounded-none md:tm-bg-transparent md:tm-p-0 md:tm-text-inherit',
                  MOBILE_PILL_CLASS[tone],
                ],
          )}
        >
          {!highlighted && !isMobileBar ? (
            <span
              data-testid="job-card-advertisement-heading-dot"
              aria-hidden
              className={cn('tm-size-2 tm-shrink-0 tm-rounded-full md:tm-hidden', MOBILE_DOT_CLASS[tone])}
            />
          ) : null}
          {highlighted ? (
            <Icon
              name="clock"
              size={16}
              data-testid="job-card-advertisement-heading-icon"
              aria-hidden
            />
          ) : null}
          <span
            data-testid="job-card-advertisement-heading-label"
            className={cn(
              highlighted
                ? 'tm-text-base'
                : isMobileBar
                  ? 'tm-text-base md:tm-text-sm'
                  : 'tm-text-xs md:tm-text-sm',
              isMobileBar
                ? ['tm-font-semibold tm-uppercase', isEnded && 'md:tm-font-medium']
                : [
                    !highlighted && 'tm-font-semibold md:tm-font-normal',
                    LABEL_WEIGHT[tone],
                    highlighted
                      ? (tone === 'warning' || tone === 'ended') && 'tm-uppercase'
                      : (tone === 'warning' || tone === 'ended') && 'md:tm-uppercase',
                  ],
            )}
          >
            {effectiveLabel}
          </span>
        </span>
      ) : null}
      {dateInfo ? (
        <span
          data-testid="job-card-advertisement-heading-date"
          className={cn(
            highlighted
              ? 'tm-text-base'
              : isMobileBar
                ? 'tm-text-base md:tm-text-sm'
                : 'tm-text-sm',
            'tm-font-normal tm-text-secondary-default',
          )}
        >
          {effectiveLabel ? ' ' : null}
          {dateInfo}
        </span>
      ) : null}
    </div>
  )
}

AdvertisementHeader.displayName = 'AdvertisementHeader'
