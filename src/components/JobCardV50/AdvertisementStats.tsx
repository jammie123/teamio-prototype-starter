import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { Link } from '../Link'
import {
  JobResponseRateBadge,
  type JobResponseRateBadgeProps,
} from '../JobResponseRateBadge'
import { formatCount } from './lib/format'

/** Prodloužit for an advertisement that ends soon, Znovuvystavit for an ended one. */
export type AdvertisementStatsAction = 'prolong' | 'republish'

const ACTION_CONFIG: Record<AdvertisementStatsAction, { label: string; testId: string }> = {
  prolong: { label: 'Prodloužit', testId: 'job-card-disappearance-prolong' },
  republish: { label: 'Znovuvystavit', testId: 'job-card-advertisement-republish' },
}

export interface AdvertisementStatsProps extends StyleProps {
  viewCount?: number
  onStatistics?: () => void
  onDetail?: () => void
  /** Primary button right of the stats link. Omit for a running advertisement. */
  action?: AdvertisementStatsAction
  onAction?: () => void
  /** Optional response-rate badge immediately to the right of the stats link. */
  responseRate?: JobResponseRateBadgeProps
}

/**
 * Compact advertisement footer: aggregated views with a chevron, optional response-rate
 * badge, and optionally Prodloužit / Znovuvystavit.
 */
export function AdvertisementStats({
  viewCount,
  onStatistics,
  onDetail,
  action,
  onAction,
  responseRate,
  className,
}: AdvertisementStatsProps) {
  const formattedViews = viewCount === undefined ? undefined : formatCount(viewCount)
  const hasViews = formattedViews !== undefined

  return (
    <div
      data-testid="job-card-advertisement-stats"
      className={cn(
        'tm-mt-0 tm-flex tm-w-full tm-shrink-0 tm-items-center tm-gap-2 tm-pt-4 md:tm-mt-auto',
        className,
      )}
    >
      <Link
        underlined="never"
        variant="primary"
        aria-label={hasViews ? `${formattedViews} zhlédnutí` : 'Přehled'}
        data-testid="job-card-advertisement-detail-action"
        className="tm-inline-flex tm-items-center tm-gap-1 tm-text-sm tm-font-normal"
        onClick={onDetail ?? onStatistics}
      >
        {hasViews ? (
          <span data-testid="job-card-advertisement-aggregate-views" className="tm-contents">
            <Icon name="eye" size={20} strokeWidth={1.5} aria-hidden />
            {formattedViews}
          </span>
        ) : null}
        <Icon name="chevron-right" className="tm-text-base tm-leading-none" aria-hidden />
      </Link>
      {responseRate ? (
        <JobResponseRateBadge {...responseRate} className="tm-shrink-0" />
      ) : null}
      {action ? (
        <Button
          variant="primary"
          size="small"
          className="tm-ml-auto !tm-min-h-7 !tm-px-3"
          data-testid={ACTION_CONFIG[action].testId}
          onClick={onAction}
        >
          {ACTION_CONFIG[action].label}
        </Button>
      ) : null}
    </div>
  )
}

AdvertisementStats.displayName = 'AdvertisementStats'
