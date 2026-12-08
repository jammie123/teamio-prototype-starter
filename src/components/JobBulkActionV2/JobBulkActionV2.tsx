import { forwardRef } from 'react'
import { JobBulkAction, type JobBulkActionProps } from '../JobBulkAction'
import { Link } from '../Link'

export interface JobBulkActionV2Props extends JobBulkActionProps {
  /** When false, shows the enable link instead of the bulk bar. */
  active?: boolean
  onTurnOn?: () => void
}

/**
 * Job listing bulk-edit control. Inactive: secondary "Zapnout hromadné akce" link.
 * Active: the existing JobBulkAction bar (select-all, archive, transfer, turn off).
 */
export const JobBulkActionV2 = forwardRef<HTMLDivElement, JobBulkActionV2Props>(
  function JobBulkActionV2({ active = false, onTurnOn, className, ...barProps }, ref) {
    if (!active) {
      return (
        <Link
          variant="secondary"
          data-testid="job-bulk-action-v2-turn-on"
          className={className}
          onClick={onTurnOn}
        >
          Zapnout hromadné akce
        </Link>
      )
    }

    return <JobBulkAction ref={ref} className={className} {...barProps} />
  },
)

JobBulkActionV2.displayName = 'JobBulkActionV2'
