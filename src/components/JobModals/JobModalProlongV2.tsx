import { JobModalActionPlaces, type JobModalActionPlacesProps } from './JobModalActionPlaces'
import { JOB_MODAL_COPY } from './jobModalCopy'
import type { JobModalAdvertisementSection, JobModalCreditAccount } from './types'

export const DEFAULT_PROLONG_CREDIT_ACCOUNTS: JobModalCreditAccount[] = [
  { id: 'main', label: 'Hlavní konto (120 kreditů)' },
  { id: 'hr-prague', label: 'HR tým Praha (45 kreditů)' },
  { id: 'seasonal', label: 'Brigády a sezónní nábor (18 kreditů)' },
]

export type JobModalProlongV2Props = Omit<
  JobModalActionPlacesProps,
  | 'title'
  | 'confirmLabel'
  | 'placesTableVariant'
  | 'additionalPlaces'
  | 'additionalPlacesLabel'
  | 'additionalPlacesHideLabel'
  | 'advertisementSections'
> & {
  title?: string
  confirmLabel?: string
  /** Additional places are not supported in ProlongV2 — `additionalPlaces` is omitted from sections. */
  advertisementSections?: Omit<JobModalAdvertisementSection, 'additionalPlaces'>[]
}

export function JobModalProlongV2({
  title = JOB_MODAL_COPY.prolongV2.title,
  description = JOB_MODAL_COPY.prolongV2.description,
  confirmLabel = JOB_MODAL_COPY.prolongV2.confirm,
  creditAccounts = DEFAULT_PROLONG_CREDIT_ACCOUNTS,
  advertisementSections,
  ...rest
}: JobModalProlongV2Props) {
  return (
    <JobModalActionPlaces
      {...rest}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      creditAccounts={creditAccounts}
      advertisementSections={advertisementSections?.map((section) => ({
        ...section,
        additionalPlaces: undefined,
      }))}
      placesTableVariant="prolongV2"
    />
  )
}

JobModalProlongV2.displayName = 'JobModalProlongV2'
