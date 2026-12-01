import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Button } from '../Button'
import { EmptyStateIllustration } from './EmptyStateIllustration'

export type EmptyStateVariant = 'open' | 'published' | 'unpublished' | 'draft' | 'archived'

export const EMPTY_STATE_COPY = {
  open: {
    title: 'Nemáte žádné otevřené nábory',
    description:
      'Tady najdete všechny nábory, které jsou v běhu, i ty s ukončenou inzercí, dokud je nearchivujete.',
    cta: 'Vytvořit nábor',
  },
  published: {
    title: 'Žádný nábor zatím není zveřejněný',
    description:
      'Nábory se zveřejněnou inzercí se objeví tady. Zkontrolujte záložku Nezveřejněné, možná inzerce doběhla.',
    cta: 'Vytvořit nábor',
  },
  unpublished: {
    title: 'Nemáte žádné nezveřejněné nábory',
    description:
      'Tady najdete nábory, jejichž inzerce skončila, a také ty, které zatím neinzerujete.',
  },
  draft: {
    title: 'Nemáte žádný rozpracovaný nábor',
    description:
      'Nábory, které jste nedokončili, se uloží tady, takže se k nim můžete kdykoli vrátit.',
  },
  archived: {
    title: 'Archiv je zatím prázdný',
    description:
      'Nábory, které archivujete, najdete tady. Máte je po ruce, ale nepřekážejí vám mezi aktivními.',
  },
} as const

export interface EmptyStateProps extends StyleProps {
  variant?: EmptyStateVariant
  onCreateJob?: () => void
}

export function EmptyState({
  variant = 'open',
  onCreateJob,
  className,
}: EmptyStateProps) {
  const copy = EMPTY_STATE_COPY[variant]
  const cta = 'cta' in copy ? copy.cta : undefined

  return (
    <div
      role="status"
      data-testid="empty-state"
      className={cn(
        'tm-flex',
        'tm-w-full',
        'tm-flex-col',
        'tm-items-center',
        'tm-gap-6',
        'tm-px-6',
        'tm-py-16',
        'tm-text-center',
        className,
      )}
    >
      <EmptyStateIllustration />
      <div className="tm-flex tm-max-w-[32rem] tm-flex-col tm-gap-2">
        <h2 className="tm-m-0 tm-text-xl tm-font-semibold tm-text-primary-default">
          {copy.title}
        </h2>
        <p className="tm-m-0 tm-text-base tm-text-secondary-default">{copy.description}</p>
      </div>
      {cta ? (
        <Button variant="primary" onClick={onCreateJob}>
          {cta}
        </Button>
      ) : null}
    </div>
  )
}

EmptyState.displayName = 'EmptyState'
