import { JobPortalLogo } from '../JobPortalLogo'
import { JOB_MODAL_COPY } from './jobModalCopy'
import {
  JobModalProductChoice,
  type JobModalProductChoiceProps,
} from './JobModalProductChoice'

export type JobModalBoostProps = Omit<
  JobModalProductChoiceProps,
  'title' | 'confirmLabel' | 'cardTitle' | 'cardPerex' | 'cardPrice' | 'cardLogo'
> & {
  title?: string
  confirmLabel?: string
}

export function JobModalBoost({
  title = JOB_MODAL_COPY.boost.title,
  confirmLabel = JOB_MODAL_COPY.boost.confirm,
  ...rest
}: JobModalBoostProps) {
  return (
    <JobModalProductChoice
      title={title}
      confirmLabel={confirmLabel}
      cardTitle={JOB_MODAL_COPY.boost.card.title}
      cardPerex={JOB_MODAL_COPY.boost.card.perex}
      cardLogo={<JobPortalLogo type="jobs-cz" title="" className="tm-size-8" />}
      {...rest}
    />
  )
}

JobModalBoost.displayName = 'JobModalBoost'
