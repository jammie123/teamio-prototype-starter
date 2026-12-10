import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Icon } from '../Icon'

export const HIGHLIGHT_PROMO_BUTTON_LABEL = 'Máte málo reakcí?'

export interface HighlightPromoButtonProps
  extends StyleProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'children'> {
  /** Replaces the default label "Máte málo reakcí?". */
  label?: string
}

/**
 * Compact promo button shown next to the candidate pipeline. Opens the dialog
 * that offers to highlight or top the advertisement.
 */
export const HighlightPromoButton = forwardRef<HTMLButtonElement, HighlightPromoButtonProps>(
  function HighlightPromoButton(
    { label = HIGHLIGHT_PROMO_BUTTON_LABEL, type = 'button', className, ...rest },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        data-testid="job-card-highlight-promo"
        className={cn(
          'tm-inline-flex',
          'tm-shrink-0',
          'tm-items-center',
          'tm-gap-2',
          'tm-self-start',
          'md:tm-self-center',
          'tm-whitespace-nowrap',
          'tm-rounded-full',
          'tm-border',
          'tm-border-solid',
          'tm-border-emotion-warning-hover',
          'tm-bg-basic',
          'tm-py-1',
          'tm-pl-1',
          'tm-pr-3',
          'tm-font-inherit',
          'tm-text-sm',
          'tm-font-medium',
          'tm-text-primary-default',
          'tm-cursor-pointer',
          'tm-transition-colors',
          'hover:tm-bg-emotion-warning-background',
          'active:tm-bg-action-warning-default',
          'focus-visible:tm-outline-0',
          'focus-visible:tm-ring',
          className,
        )}
        {...rest}
      >
        <span
          aria-hidden="true"
          className="tm-inline-flex tm-size-6 tm-shrink-0 tm-items-center tm-justify-center tm-rounded-full tm-bg-action-warning-hover tm-text-emotion-warning-emphasis"
        >
          <Icon name="lightbulb" size={14} />
        </span>
        <span>{label}</span>
        <Icon name="chevron-right" className="tm-text-secondary-default" />
      </button>
    )
  },
)

HighlightPromoButton.displayName = 'HighlightPromoButton'
