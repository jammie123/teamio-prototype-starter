import { forwardRef } from 'react'
import { JobPageHeader, type JobPageHeaderProps } from '../JobPageHeader'
import { Option } from '../OptionList'
import { SplitButton } from '../SplitButton'

export type JobPageHeaderV2Props = Omit<
  JobPageHeaderProps,
  'bulkActionsActive' | 'onBulkActionsToggle'
>

function defaultAddActions(onAddJob?: () => void, onAddBrigade?: () => void) {
  return (
    <SplitButton label="Přidat nábor" onClick={onAddJob} menuLabel="Další možnosti přidání">
      <Option onClick={onAddBrigade}>Přidat brigádu</Option>
    </SplitButton>
  )
}

/**
 * Job listing page header without the bulk-actions toggle. Enable bulk editing
 * from JobBulkActionV2 in the listing slot instead.
 */
export const JobPageHeaderV2 = forwardRef<HTMLElement, JobPageHeaderV2Props>(
  function JobPageHeaderV2({ onAddJob, onAddBrigade, actions, ...rest }, ref) {
    return (
      <JobPageHeader
        ref={ref}
        onAddJob={onAddJob}
        onAddBrigade={onAddBrigade}
        actions={actions ?? defaultAddActions(onAddJob, onAddBrigade)}
        {...rest}
      />
    )
  },
)

JobPageHeaderV2.displayName = 'JobPageHeaderV2'
