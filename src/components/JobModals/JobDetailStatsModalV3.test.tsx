import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { JOB_DETAIL_STATS_COPY } from './jobDetailStatsCopy'
import {
  buildMultiAdvertisementPlaceRows,
  multiAdvertisementFixtureForPeriod,
  sampleJobDetailStatsJobTitle,
  sampleJobDetailStatsPublishedAt,
  withJobDetailStatsResponseRates,
} from './jobDetailStatsFixtures'
import { JobDetailStatsModalV3 } from './JobDetailStatsModalV3'

const TODAY = new Date(2026, 10, 4)

const fixture = multiAdvertisementFixtureForPeriod(
  'sincePublication',
  sampleJobDetailStatsPublishedAt,
  TODAY,
)

const rows = withJobDetailStatsResponseRates(
  buildMultiAdvertisementPlaceRows(TODAY),
)
const singleAdRows = rows.filter((row) => row.advertisementId === 'ad-1')
const summaryWithRates = { ...fixture.summary, places: rows }

function renderModal(
  props: Partial<React.ComponentProps<typeof JobDetailStatsModalV3>> = {},
) {
  return render(
    <JobDetailStatsModalV3
      jobId="job-1"
      defaultOpen
      status="ready"
      today={TODAY}
      series={fixture.series}
      summary={summaryWithRates}
      jobTitle={sampleJobDetailStatsJobTitle}
      {...props}
    />,
  )
}

function getTable() {
  return screen.getByRole('table', {
    name: JOB_DETAIL_STATS_COPY.tableAriaLabel,
  })
}

describe('JobDetailStatsModalV3', () => {
  it('keeps numeric Míra reakce and a last badge column instead of Akce', () => {
    renderModal()
    expect(
      within(getTable())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual([
      JOB_DETAIL_STATS_COPY.columns.place,
      'Název inzerátu',
      'Inzerováno',
      JOB_DETAIL_STATS_COPY.columns.views,
      JOB_DETAIL_STATS_COPY.columns.reactions,
      JOB_DETAIL_STATS_COPY.columns.reactionRate,
      JOB_DETAIL_STATS_COPY.columns.responseRateComparison,
    ])
    expect(
      within(getTable()).queryByRole('columnheader', { name: 'Akce' }),
    ).not.toBeInTheDocument()
    expect(
      within(getTable()).queryAllByTestId('job-detail-stats-place-actions'),
    ).toHaveLength(0)
  })

  it('renders JobResponseRateBadge on every place row', () => {
    renderModal()
    const placeRows = within(getTable()).getAllByTestId(
      'job-detail-stats-place-row',
    )
    expect(placeRows).toHaveLength(3)
    placeRows.forEach((row) => {
      expect(
        within(row).getByTestId('job-response-rate-badge'),
      ).toBeInTheDocument()
    })
  })

  it('leaves the totals last cell empty and aligned with the badge column', () => {
    renderModal()
    const total = within(getTable()).getByTestId('job-detail-stats-table-total')
    expect(total.querySelectorAll('td')).toHaveLength(7)
    expect(
      within(total).queryByTestId('job-response-rate-badge'),
    ).not.toBeInTheDocument()
  })

  it('keeps the badge column when a row has no responseRate', () => {
    renderModal({
      summary: {
        ...fixture.summary,
        places: buildMultiAdvertisementPlaceRows(TODAY),
      },
    })
    expect(
      within(getTable()).getByRole('columnheader', {
        name: JOB_DETAIL_STATS_COPY.columns.responseRateComparison,
      }),
    ).toBeInTheDocument()
    expect(
      within(getTable()).queryAllByTestId('job-response-rate-badge'),
    ).toHaveLength(0)
    expect(
      within(getTable()).getAllByTestId('job-detail-stats-place-response-rate'),
    ).toHaveLength(3)
  })

  it('sizes the badge column to 12rem', () => {
    renderModal()
    expect(
      screen.getByTestId('job-detail-stats-response-rate-col'),
    ).toHaveClass('tm-w-[12rem]')
  })

  it('widens the modal only when the advertisement column is shown', () => {
    const { unmount } = renderModal()
    expect(screen.getByTestId('job-detail-stats-modal')).toHaveClass(
      'tm-max-w-[1600px]',
    )
    expect(screen.getByTestId('job-detail-stats-modal')).not.toHaveClass(
      'tm-max-w-[900px]',
    )
    unmount()

    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(screen.getByTestId('job-detail-stats-modal')).toHaveClass(
      'tm-max-w-[900px]',
    )
    expect(screen.getByTestId('job-detail-stats-modal')).not.toHaveClass(
      'tm-max-w-[1600px]',
    )
  })

  it('gives the advertisement column a fixed 20.8rem width (256px + 30%)', () => {
    renderModal()
    expect(
      screen.getByTestId('job-detail-stats-advertisement-col'),
    ).toHaveClass('tm-w-[20.8rem]')
  })

  it('narrows the Místo vystavení column when the advertisement column is shown', () => {
    const { unmount } = renderModal()
    expect(screen.getByTestId('job-detail-stats-place-col')).toHaveClass(
      'tm-w-[20%]',
    )
    unmount()

    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(screen.getByTestId('job-detail-stats-place-col')).toHaveClass(
      'tm-w-[22%]',
    )
  })

  it('hides the job title above the table when there are multiple ads', () => {
    renderModal()
    expect(
      screen.queryByTestId('job-detail-stats-job-title'),
    ).not.toBeInTheDocument()
  })

  it('truncates the advertisement name and exposes the full name as a tooltip', () => {
    renderModal()
    const longTitle = rows[2].advertisementTitle as string
    const cell = within(getTable()).getAllByTestId(
      'job-detail-stats-place-advertisement',
    )[2]
    expect(cell).toHaveTextContent(longTitle)
    expect(cell).toHaveAttribute('title', longTitle)
    expect(cell).toHaveClass('tm-truncate')
  })

  it('omits the advertisement column and keeps the job title for a single ad', () => {
    renderModal({ summary: { ...fixture.summary, places: singleAdRows } })
    expect(
      within(getTable()).queryByRole('columnheader', {
        name: 'Název inzerátu',
      }),
    ).not.toBeInTheDocument()
    expect(screen.getByTestId('job-detail-stats-job-title')).toHaveTextContent(
      sampleJobDetailStatsJobTitle,
    )
  })

  it('lets showAdvertisementColumn override the automatic detection', () => {
    renderModal({
      showAdvertisementColumn: true,
      summary: { ...fixture.summary, places: singleAdRows },
    })
    expect(
      within(getTable()).getByRole('columnheader', { name: 'Název inzerátu' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByTestId('job-detail-stats-job-title'),
    ).not.toBeInTheDocument()
  })

  it('renames the date column to Inzerováno and shows the run status per place', () => {
    renderModal()
    const table = getTable()
    expect(
      within(table).queryByRole('columnheader', { name: 'Vystaveno' }),
    ).not.toBeInTheDocument()
    expect(
      within(table)
        .getAllByTestId('job-detail-stats-place-status')
        .map((status) => status.textContent),
    ).toEqual(['běží', 'brzy končí', 'ukončeno'])
  })

  it('portals the response-rate popover into the modal content above overflow containers', async () => {
    const user = userEvent.setup()
    renderModal()

    const modal = screen.getByTestId('job-detail-stats-modal')
    expect(modal).toHaveClass('!tm-overflow-visible')

    const firstToggle = within(getTable()).getAllByTestId(
      'job-response-rate-badge-toggle',
    )[0]
    await user.hover(firstToggle)

    const popover = await screen.findByTestId(
      'job-response-rate-badge-dropdown',
    )
    expect(modal).toContainElement(popover)
    expect(getTable()).not.toContainElement(popover)
    expect(popover).toHaveClass('tm-z-[60]')
  })
})
