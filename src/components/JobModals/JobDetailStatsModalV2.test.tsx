import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  countJobDetailStatsAdvertisements,
  hasMultipleJobDetailStatsAdvertisements,
  resolveJobDetailStatsPlaceAction,
  resolveJobDetailStatsPlaceStatus,
} from './jobDetailStatsAdvertisements'
import { JOB_DETAIL_STATS_COPY } from './jobDetailStatsCopy'
import {
  buildMultiAdvertisementPlaceRows,
  multiAdvertisementFixtureForPeriod,
  sampleJobDetailStatsJobTitle,
  sampleJobDetailStatsPublishedAt,
} from './jobDetailStatsFixtures'
import { JobDetailStatsModalV2 } from './JobDetailStatsModalV2'

const TODAY = new Date(2026, 10, 4)

const fixture = multiAdvertisementFixtureForPeriod(
  'sincePublication',
  sampleJobDetailStatsPublishedAt,
  TODAY,
)

const rows = buildMultiAdvertisementPlaceRows(TODAY)
const singleAdRows = rows.filter((row) => row.advertisementId === 'ad-1')

function renderModal(props: Partial<React.ComponentProps<typeof JobDetailStatsModalV2>> = {}) {
  return render(
    <JobDetailStatsModalV2
      jobId="job-1"
      defaultOpen
      status="ready"
      today={TODAY}
      series={fixture.series}
      summary={fixture.summary}
      jobTitle={sampleJobDetailStatsJobTitle}
      {...props}
    />,
  )
}

function getTable() {
  return screen.getByRole('table', { name: JOB_DETAIL_STATS_COPY.tableAriaLabel })
}

describe('jobDetailStatsAdvertisements', () => {
  it('counts distinct advertisements and detects more than one', () => {
    expect(countJobDetailStatsAdvertisements(rows)).toBe(2)
    expect(hasMultipleJobDetailStatsAdvertisements(rows)).toBe(true)
    expect(hasMultipleJobDetailStatsAdvertisements(singleAdRows)).toBe(false)
    expect(hasMultipleJobDetailStatsAdvertisements([{ ...rows[0], advertisementId: undefined, advertisementTitle: undefined }])).toBe(false)
  })

  it('resolves běží / brzy končí / ukončeno and the matching action', () => {
    expect(resolveJobDetailStatsPlaceStatus(rows[0], TODAY)).toBe('running')
    expect(resolveJobDetailStatsPlaceStatus(rows[1], TODAY)).toBe('endingSoon')
    expect(resolveJobDetailStatsPlaceStatus(rows[2], TODAY)).toBe('ended')
    expect(resolveJobDetailStatsPlaceStatus({}, TODAY)).toBe('never')

    expect(resolveJobDetailStatsPlaceAction('ended')).toBe('republish')
    expect(resolveJobDetailStatsPlaceAction('running')).toBe('highlight')
    expect(resolveJobDetailStatsPlaceAction('endingSoon')).toBe('extend')
    expect(resolveJobDetailStatsPlaceAction('never')).toBeUndefined()
  })
})

describe('JobDetailStatsModalV2', () => {
  it('shows "Název inzerátu" as the 2nd column and last column "Akce" for multiple ads', () => {
    renderModal({ onRepublish: vi.fn(), onHighlight: vi.fn(), onExtend: vi.fn() })
    expect(within(getTable()).getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      JOB_DETAIL_STATS_COPY.columns.place,
      'Název inzerátu',
      'Inzerováno',
      JOB_DETAIL_STATS_COPY.columns.views,
      JOB_DETAIL_STATS_COPY.columns.reactions,
      JOB_DETAIL_STATS_COPY.columns.reactionRate,
      'Akce',
    ])
  })

  it('widens the modal only when the advertisement column is shown', () => {
    const { unmount } = renderModal()
    expect(screen.getByTestId('job-detail-stats-modal')).toHaveClass('tm-max-w-[1600px]')
    expect(screen.getByTestId('job-detail-stats-modal')).not.toHaveClass('tm-max-w-[900px]')
    unmount()

    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(screen.getByTestId('job-detail-stats-modal')).toHaveClass('tm-max-w-[900px]')
    expect(screen.getByTestId('job-detail-stats-modal')).not.toHaveClass('tm-max-w-[1600px]')
  })

  it('gives the advertisement column a fixed 20.8rem width (256px + 30%)', () => {
    renderModal()
    expect(screen.getByTestId('job-detail-stats-advertisement-col')).toHaveClass('tm-w-[20.8rem]')
  })

  it('narrows the Místo vystavení column when the advertisement column is shown', () => {
    const { unmount } = renderModal()
    expect(screen.getByTestId('job-detail-stats-place-col')).toHaveClass('tm-w-[20%]')
    unmount()

    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(screen.getByTestId('job-detail-stats-place-col')).toHaveClass('tm-w-[22%]')
  })

  it('hides the job title above the table when there are multiple ads', () => {
    renderModal()
    expect(screen.queryByTestId('job-detail-stats-job-title')).not.toBeInTheDocument()
  })

  it('truncates the advertisement name and exposes the full name as a tooltip', () => {
    renderModal()
    const longTitle = rows[2].advertisementTitle as string
    const cell = within(getTable()).getAllByTestId('job-detail-stats-place-advertisement')[2]
    expect(cell).toHaveTextContent(longTitle)
    expect(cell).toHaveAttribute('title', longTitle)
    expect(cell).toHaveClass('tm-truncate')
  })

  it('omits the advertisement column and keeps the job title for a single ad', () => {
    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(within(getTable()).queryByRole('columnheader', { name: 'Název inzerátu' })).not.toBeInTheDocument()
    expect(screen.getByTestId('job-detail-stats-job-title')).toHaveTextContent(
      sampleJobDetailStatsJobTitle,
    )
  })

  it('lets showAdvertisementColumn override the automatic detection', () => {
    renderModal({
      showAdvertisementColumn: true,
      summary: { ...fixture.summary, places: singleAdRows },
    })
    expect(within(getTable()).getByRole('columnheader', { name: 'Název inzerátu' })).toBeInTheDocument()
    expect(screen.queryByTestId('job-detail-stats-job-title')).not.toBeInTheDocument()
  })

  it('renames the date column to Inzerováno and shows the run status per place', () => {
    renderModal()
    const table = getTable()
    expect(within(table).queryByRole('columnheader', { name: 'Vystaveno' })).not.toBeInTheDocument()
    expect(
      within(table).getAllByTestId('job-detail-stats-place-status').map((status) => status.textContent),
    ).toEqual(['běží', 'brzy končí', 'ukončeno'])
  })

  it('offers Zvýraznit / Prodloužit / Znovuvystavit per status and calls the handler', async () => {
    const user = userEvent.setup()
    const onHighlight = vi.fn()
    const onExtend = vi.fn()
    const onRepublish = vi.fn()
    renderModal({ onHighlight, onExtend, onRepublish })

    const menus = within(getTable()).getAllByTestId('job-detail-stats-place-actions')
    expect(menus).toHaveLength(3)

    await user.click(menus[0])
    await user.click(await screen.findByRole('option', { name: 'Zvýraznit' }))
    expect(onHighlight).toHaveBeenCalledWith(expect.objectContaining({ id: 'ad-1-jobs-cz' }))

    await user.click(menus[1])
    await user.click(await screen.findByRole('option', { name: 'Prodloužit' }))
    expect(onExtend).toHaveBeenCalledWith(expect.objectContaining({ id: 'ad-1-prace-cz' }))

    await user.click(menus[2])
    await user.click(await screen.findByRole('option', { name: 'Znovuvystavit' }))
    expect(onRepublish).toHaveBeenCalledWith(expect.objectContaining({ id: 'ad-2-jobs-cz' }))
  })

  it('renders no Akce column without handlers', () => {
    renderModal()
    expect(within(getTable()).queryByRole('columnheader', { name: 'Akce' })).not.toBeInTheDocument()
    expect(within(getTable()).queryAllByTestId('job-detail-stats-place-actions')).toHaveLength(0)
  })

  it('keeps the totals row aligned with the number of columns', () => {
    renderModal({ onHighlight: vi.fn() })
    const total = within(getTable()).getByTestId('job-detail-stats-table-total')
    expect(total.querySelectorAll('td')).toHaveLength(7)
  })
})
