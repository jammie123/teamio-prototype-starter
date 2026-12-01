import emptyIllustration from './empty-state.png'

export interface EmptyStateIllustrationProps {
  className?: string
}

export function EmptyStateIllustration({ className }: EmptyStateIllustrationProps) {
  return (
    <img
      src={emptyIllustration}
      alt=""
      aria-hidden="true"
      width={200}
      height={142}
      data-testid="empty-state-illustration"
      className={className}
    />
  )
}

EmptyStateIllustration.displayName = 'EmptyStateIllustration'
