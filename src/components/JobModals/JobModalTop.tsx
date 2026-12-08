import { JobPortalLogo } from '../JobPortalLogo'
import { JOB_MODAL_COPY } from './jobModalCopy'
import {
  JobModalProductChoice,
  type JobModalProductChoiceProps,
} from './JobModalProductChoice'

export type JobModalTopProps = Omit<
  JobModalProductChoiceProps,
  'title' | 'confirmLabel' | 'cardTitle' | 'cardPerex' | 'cardPrice' | 'cardLogo'
> & {
  title?: string
  confirmLabel?: string
}

export function JobModalTop({
  title = JOB_MODAL_COPY.top.title,
  confirmLabel = JOB_MODAL_COPY.top.confirm,
  ...rest
}: JobModalTopProps) {
  return (
    <JobModalProductChoice
      title={title}
      confirmLabel={confirmLabel}
      cardTitle={JOB_MODAL_COPY.top.card.title}
      cardPerex={JOB_MODAL_COPY.top.card.perex}
      cardPrice={JOB_MODAL_COPY.top.card.price}
      cardLogo={<JobPortalLogo type="jobs-cz" title="" className="tm-size-8" />}
      {...rest}
    />
  )
}

JobModalTop.displayName = 'JobModalTop'
