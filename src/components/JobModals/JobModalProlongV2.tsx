import { JobModalActionPlaces, type JobModalActionPlacesProps } from './JobModalActionPlaces'
import { JOB_MODAL_COPY } from './jobModalCopy'
import type { JobModalCreditAccount } from './types'

export const DEFAULT_PROLONG_CREDIT_ACCOUNTS: JobModalCreditAccount[] = [
  { id: 'main', label: 'Hlavní konto (120 kreditů)' },
  { id: 'hr-prague', label: 'HR tým Praha (45 kreditů)' },
  { id: 'seasonal', label: 'Brigády a sezónní nábor (18 kreditů)' },
]

export type JobModalProlongV2Props = Omit<
  JobModalActionPlacesProps,
  'title' | 'confirmLabel' | 'placesTableVariant'
> & {
  title?: string
  confirmLabel?: string
}

export function JobModalProlongV2({
  title = JOB_MODAL_COPY.prolongV2.title,
  description = JOB_MODAL_COPY.prolongV2.description,
  confirmLabel = JOB_MODAL_COPY.prolongV2.confirm,
  creditAccounts = DEFAULT_PROLONG_CREDIT_ACCOUNTS,
  ...rest
}: JobModalProlongV2Props) {
  return (
    <JobModalActionPlaces
      {...rest}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      creditAccounts={creditAccounts}
      placesTableVariant="prolongV2"
    />
  )
}

JobModalProlongV2.displayName = 'JobModalProlongV2'
