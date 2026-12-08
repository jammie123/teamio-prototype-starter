import { forwardRef, useState, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Card } from '../Card'
import { Checkbox } from '../Checkbox'
import { JobMenu } from '../JobMenu'
import {
  HighlightPromoModal,
  type HighlightPromoChoice,
} from '../JobModals/HighlightPromoModal'
import type { JobCardMenuHandlers } from '../JobShared/jobCardMenu'
import type { JobResponseRateBadgeProps } from '../JobResponseRateBadge'
import { HighlightPromoButton } from './HighlightPromoButton'
import { JobCardAdvertisements } from './JobCardAdvertisements'
import type { JobAssigneePerson } from './JobAssignee'
import { JobCardHeader } from './JobCardHeader'
import { buildJobCardAdvertisements } from './lib/jobCardAdvertisements'
import { JobNote } from './JobNote'
import { JobPipeline } from './JobPipeline'
import type { JobAdvertisement, JobCandidateStat, JobCardCandidates, JobCardNote, JobStatus } from './types'

export interface JobCardV50Props
  extends StyleProps,
    JobCardMenuHandlers,
    Omit<HTMLAttributes<HTMLElement>, 'color' | 'title'> {
  title: string
  /** Prezentační jednotka, zobrazená za názvem náboru. */
  department?: string
  owner?: string
  hiringManagers?: string[]
  /** Other people involved next to the owner and hiring managers (e.g. HR colleagues). */
  colleagues?: JobAssigneePerson[]
  /**
   * published = running job, unpublished = ended by the recruiter ("Ukončené vystavování"),
   * archived = "Archivní" pill with ended advertisements, draft = compact row with last change.
   */
  status?: JobStatus
  candidates?: JobCardCandidates
  onCandidatesClick?: (stat: JobCandidateStat) => void
  advertisements?: JobAdvertisement[]
  showAdvertisementTitle?: boolean
  /** Poznámka k náboru, pod pipeline v levém sloupci. */
  note?: JobCardNote
  onExpandNote?: () => void
  /** Reference date for "Brzy končí" and "Expirováno"; defaults to today. */
  now?: Date
  onViewStatisticsClick?: () => void
  onAdvertisementDetailClick?: () => void
  onAdvertisementPreviewClick?: () => void
  /** Pre-formatted Czech date shown on a draft (`3. 11. 2026`). */
  lastChanged?: string
  /**
   * Hiring Manager view: pipeline shows K ohodnocení / Celkem, the advertisement column
   * is hidden, and the note is not shown. Preview stays in the header capsule.
   */
  isHiringManager?: boolean
  /** Shows a leading checkbox so the job can be included in bulk actions. */
  isBulkAction?: boolean
  isSelected?: boolean
  onBulkSelectChange?: (selected: boolean) => void
  /**
   * Shows the "Máte málo reakcí?" button next to the pipeline. Click opens HighlightPromoModal.
   * Only rendered where the pipeline is (not for drafts or the Hiring Manager view).
   */
  showHighlightPromo?: boolean
  /** Primary button in the promo dialog; receives the chosen option. */
  onHighlightPromoConfirm?: (choice: HighlightPromoChoice) => void
  /** "Později" in the promo dialog. */
  onHighlightPromoLater?: () => void
  /** "Upravit text" in the promo dialog. */
  onEditAdvertisementText?: () => void
  /** "Doplnit mzdu" in the promo dialog. */
  onFillSalary?: () => void
  /** "Porovnat" in the promo dialog. */
  onCompareSalary?: () => void
  /** Optional response-rate badge to the right of AdvertisementStats in the ad column. */
  responseRate?: JobResponseRateBadgeProps
}

/**
 * Listing card for one recruitment (V50): title, assignees, candidate pipeline,
 * optional note, and the advertisement column (portals, dates, stats; 450px from md up).
 * Adds JobResponseRateBadge to the right of AdvertisementStats.
 *
 * Advertisement states: running (date only), ending soon, expired up to 7 days ago (highlighted),
 * expired more than 7 days ago (muted) and ended by the recruiter ("Ukončené vystavování", muted).
 */
export const JobCardV50 = forwardRef<HTMLElement, JobCardV50Props>(function JobCardV50(
  {
    title,
    department,
    owner,
    hiringManagers,
    colleagues,
    status = 'published',
    candidates,
    onCandidatesClick,
    advertisements = [],
    showAdvertisementTitle = false,
    note,
    onExpandNote,
    onAddNote,
    onCreateAdvertisement,
    onEditJob,
    onDuplicateJob,
    onInviteColleagues,
    onTransferJob,
    onArchiveJob,
    onEditAdvertisement,
    onExtendAndRepublish,
    onEndPublication,
    onHighlightAdvertisement,
    onTopAdvertisement,
    onViewStatisticsClick,
    onAdvertisementDetailClick,
    onAdvertisementPreviewClick,
    lastChanged,
    isHiringManager = false,
    isBulkAction = false,
    isSelected = false,
    onBulkSelectChange,
    showHighlightPromo = false,
    onHighlightPromoConfirm,
    onHighlightPromoLater,
    onEditAdvertisementText,
    onFillSalary,
    onCompareSalary,
    responseRate,
    now,
    className,
    ...rest
  },
  ref,
) {
  const [highlightPromoOpen, setHighlightPromoOpen] = useState(false)
  const isDraft = status === 'draft'
  const isArchived = status === 'archived'
  const hasAdvertisementStatus = status === 'published' || status === 'unpublished' || isArchived
  const showAdvertisements = hasAdvertisementStatus && !isHiringManager
  const showAdMenuActions = hasAdvertisementStatus && !isArchived && !isDraft
  const advertisementColumn = buildJobCardAdvertisements(
    hasAdvertisementStatus ? status : 'published',
    hasAdvertisementStatus ? advertisements : [],
    now,
  )
  const isMuted = hasAdvertisementStatus && advertisementColumn.isMuted
  const hasNote = Boolean(note?.text.trim())
  const showPromoButton = showHighlightPromo && !isDraft && !isHiringManager && Boolean(candidates)

  return (
    <Card
      as="article"
      ref={ref}
      data-testid="job-card"
      data-variant="v50"
      className={cn(
        'tm-flex',
        'tm-flex-col',
        '!tm-p-0',
        isMuted && '!tm-bg-basic/50',
        isMuted && '!tm-shadow-none',
        className,
      )}
      {...rest}
    >
      <div
        data-testid="job-card-layout-row"
        className="tm-flex tm-w-full tm-flex-col tm-items-stretch md:tm-flex-row"
      >
        <div
          className={cn(
            'tm-flex tm-min-w-0 tm-flex-1 tm-flex-col tm-gap-3 tm-px-6 md:tm-flex-row md:tm-gap-2 md:tm-px-4',
            isDraft ? 'tm-items-stretch tm-py-3 md:tm-items-center' : 'tm-py-6',
          )}
        >
          <div
            data-testid="job-card-toolbar"
            className={cn(
              'tm-flex tm-w-full tm-shrink-0 tm-items-center tm-justify-end md:tm-contents',
              isDraft ? 'md:tm-self-center' : 'md:tm-self-start',
            )}
          >
            {isBulkAction ? (
              <Checkbox
                data-testid="job-card-bulk-select"
                aria-label={`Vybrat nábor ${title}`}
                checked={isSelected}
                onChange={(event) => onBulkSelectChange?.(event.target.checked)}
                className={cn(
                  'tm-mr-auto tm-shrink-0 md:tm-mr-0',
                  isDraft ? 'tm-self-center' : 'tm-self-start',
                )}
              />
            ) : null}
            <div
              className={cn(
                'tm-flex tm-size-8 tm-shrink-0 tm-items-center tm-justify-center',
                isDraft ? 'tm-self-center' : 'tm-self-start md:tm--top-1',
              )}
            >
              <JobMenu
                advertisements={showAdMenuActions ? advertisementColumn.advertisements : []}
                label="Akce nad náborem a inzerátem"
                testId="job-card-actions-toggle"
                onEditJob={onEditJob}
                onDuplicateJob={onDuplicateJob}
                onInviteColleagues={onInviteColleagues}
                onTransferJob={onTransferJob}
                onArchiveJob={onArchiveJob}
                onAddNote={onAddNote}
                onCreateAdvertisement={showAdMenuActions ? onCreateAdvertisement : undefined}
                onExtendAndRepublish={showAdMenuActions ? onExtendAndRepublish : undefined}
                onEndPublication={showAdMenuActions ? onEndPublication : undefined}
                onHighlightAdvertisement={showAdMenuActions ? onHighlightAdvertisement : undefined}
                onTopAdvertisement={showAdMenuActions ? onTopAdvertisement : undefined}
              />
            </div>
          </div>
          <div
            data-testid="job-card-main"
            className={cn(
              'tm-flex tm-min-w-0 tm-w-full tm-flex-1',
              isDraft ? 'tm-flex-col tm-items-stretch' : 'tm-flex-col tm-gap-4',
            )}
          >
            <JobCardHeader
              title={title}
              department={department}
              owner={owner}
              hiringManagers={hiringManagers}
              colleagues={colleagues}
              onInviteColleagues={onInviteColleagues}
              onAdvertisementPreviewClick={onAdvertisementPreviewClick}
              lastChanged={lastChanged}
              isDraft={isDraft}
              isArchived={isArchived}
            />
            {!isDraft ? (
              <>
                {candidates ? (
                  <div
                    data-testid="job-card-pipeline"
                    className={cn(
                      'tm-w-full tm-shrink-0',
                      showPromoButton &&
                        'tm-flex tm-flex-col tm-gap-2 md:tm-flex-row md:tm-items-center md:tm-gap-6',
                    )}
                  >
                    <JobPipeline
                      candidates={candidates}
                      onStatClick={onCandidatesClick}
                      isHiringManager={isHiringManager}
                    />
                    {showPromoButton ? (
                      <HighlightPromoButton onClick={() => setHighlightPromoOpen(true)} />
                    ) : null}
                  </div>
                ) : null}
                {hasNote && !isHiringManager ? (
                  <JobNote note={note as JobCardNote} onExpand={onExpandNote} className="tm-w-full" />
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        {showAdvertisements ? (
          <JobCardAdvertisements
            advertisements={advertisementColumn.advertisements}
            stats={advertisementColumn.stats}
            endedBy={advertisementColumn.endedBy}
            showAdvertisementTitle={showAdvertisementTitle}
            now={now}
            onExtendAndRepublish={onExtendAndRepublish}
            onViewStatisticsClick={onViewStatisticsClick}
            onAdvertisementDetailClick={onAdvertisementDetailClick}
            onAdvertisementPreviewClick={onAdvertisementPreviewClick}
            onHighlightAdvertisement={onHighlightAdvertisement}
            onCreateAdvertisement={isArchived ? undefined : onCreateAdvertisement}
            responseRate={responseRate}
          />
        ) : null}
      </div>
      {showPromoButton ? (
        <HighlightPromoModal
          open={highlightPromoOpen}
          onOpenChange={setHighlightPromoOpen}
          onConfirm={onHighlightPromoConfirm}
          onLater={onHighlightPromoLater}
          onEditText={onEditAdvertisementText}
          onFillSalary={onFillSalary}
          onCompareSalary={onCompareSalary}
        />
      ) : null}
    </Card>
  )
})

JobCardV50.displayName = 'JobCardV50'
