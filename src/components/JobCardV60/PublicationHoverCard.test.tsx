import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PublicationDetails, PublicationHoverCard } from './PublicationHoverCard'
import type { JobPublication } from './types'

const publication: JobPublication = {
  id: 'jobs',
  channel: 'Jobs.cz',
  startDate: '1. 9. 2026',
  endDate: '30. 9. 2026',
  viewCount: 100,
  reactionCount: 5,
}

describe('PublicationDetails', () => {
  it('renders an external-link icon button beside the portal title and no vertical divider', () => {
    const onViewAdvertisement = vi.fn()
    render(<PublicationDetails publication={publication} onViewAdvertisement={onViewAdvertisement} />)

    expect(screen.getByTestId('job-card-publication-stats')).toBeInTheDocument()
    expect(screen.getByText('Míra reakce')).toBeInTheDocument()
    expect(screen.queryByText('Konverze')).not.toBeInTheDocument()
    expect(screen.queryByText('Inzerát')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-card-advertisement-detail-link')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-card-publication-view-divider')).not.toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Zobrazit inzerát' })
    expect(button).toHaveClass('tm-size-8')
    expect(within(button).getByTestId('icon')).toHaveAttribute('data-icon-name', 'external-link')
    fireEvent.click(button)
    expect(onViewAdvertisement).toHaveBeenCalledOnce()
  })
})

describe('PublicationDetails status info', () => {
  const now = new Date(2026, 8, 27)

  it('says how soon an ending portal finishes', () => {
    render(
      <PublicationDetails
        publication={{ ...publication, endDate: '30. 9. 2026' }}
        status="endingSoon"
        now={now}
      />,
    )

    const info = screen.getByTestId('job-card-publication-status-info')
    expect(info).toHaveTextContent('Končí za 3 dny')
    expect(info).toHaveAttribute('data-tone', 'warning')
  })

  it('says "Končí dnes" when the portal ends today', () => {
    render(
      <PublicationDetails
        publication={{ ...publication, endDate: '27. 9. 2026' }}
        status="endingSoon"
        now={now}
      />,
    )

    expect(screen.getByTestId('job-card-publication-status-info')).toHaveTextContent('Končí dnes')
  })

  it('shows the end date of an ended portal', () => {
    render(
      <PublicationDetails
        publication={{ ...publication, endDate: '15. 8. 2026' }}
        status="expired"
        now={now}
      />,
    )

    const info = screen.getByTestId('job-card-publication-status-info')
    expect(info).toHaveTextContent('Ukončeno 15. 8. 2026')
    expect(info).toHaveAttribute('data-tone', 'ended')
  })

  it('shows nothing for a running portal or without a status', () => {
    const { rerender } = render(<PublicationDetails publication={publication} status="active" />)
    expect(screen.queryByTestId('job-card-publication-status-info')).not.toBeInTheDocument()

    rerender(<PublicationDetails publication={publication} />)
    expect(screen.queryByTestId('job-card-publication-status-info')).not.toBeInTheDocument()
  })
})

describe('PublicationDetails with highlights', () => {
  it('lists Jobstip and Topováno as compact name/date rows without repeating the portal logo', () => {
    render(
      <PublicationDetails
        publication={publication}
        highlights={[
          { id: 'jobstip', name: 'Jobstip', startDate: '8. 6.', endDate: '30. 9. 2026' },
          { id: 'top', name: 'Topováno', startDate: '22. 6.', endDate: '30. 9. 2026' },
        ]}
        onViewAdvertisement={vi.fn()}
      />,
    )

    expect(screen.getAllByTestId('job-portal-logo')).toHaveLength(1)

    const rows = screen.getAllByTestId('job-card-publication-highlight-row')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveClass('tm-justify-between')
    expect(within(rows[0]).queryByTestId('job-portal-logo')).not.toBeInTheDocument()
    expect(within(rows[0]).getByText('Jobstip')).toHaveClass('tm-text-teamio-pink')
    expect(within(rows[1]).getByText('Topováno')).toHaveClass('tm-text-teamio-pink')

    const periods = screen.getAllByTestId('job-card-publication-highlight-period')
    expect(periods[0]).toHaveTextContent('8. 6. – 30. 9. 2026')
    expect(periods[1]).toHaveTextContent('22. 6. – 30. 9. 2026')
    expect(screen.queryByTestId('job-card-publication-highlight-view-advertisement')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Zobrazit inzerát' })).toHaveLength(1)

    const stats = screen.getByTestId('job-card-publication-stats')
    expect(periods[1].compareDocumentPosition(stats) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByTestId('job-card-publication-dropdown-period').compareDocumentPosition(periods[0])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })
})

describe('PublicationDetails with responseRate', () => {
  it('omits the response-rate section when responseRate is not provided', () => {
    render(<PublicationDetails publication={publication} />)

    expect(screen.queryByTestId('job-card-publication-response-rate')).not.toBeInTheDocument()
    expect(screen.getByTestId('job-card-publication-conversion')).toHaveClass('tm-text-primary-default')
  })

  it('renders the response-rate comparison below stats and colors the conversion rate', () => {
    render(
      <PublicationDetails
        publication={{
          ...publication,
          viewCount: 1044,
          reactionCount: 52,
          responseRate: { status: 'above', typicalMin: 2.5, typicalMax: 4.6 },
        }}
      />,
    )

    const stats = screen.getByTestId('job-card-publication-stats')
    const responseRate = screen.getByTestId('job-card-publication-response-rate')
    expect(stats.compareDocumentPosition(responseRate) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByTestId('job-card-publication-conversion')).toHaveClass(
      'tm-text-emotion-success-emphasis',
    )
    expect(screen.getByTestId('job-response-rate-status-icon')).toHaveAttribute('data-status', 'above')
    expect(screen.getByTestId('job-response-rate-details-title')).toHaveTextContent(
      'Míra odpovědí je vyšší než obvykle',
    )
    expect(screen.getByTestId('job-response-rate-details-scale')).toBeInTheDocument()
  })

  it('uses warning emphasis for below-average response rate', () => {
    render(
      <PublicationDetails
        publication={{
          ...publication,
          viewCount: 1044,
          reactionCount: 17,
          responseRate: { status: 'below', typicalMin: 2.5, typicalMax: 4.6 },
        }}
      />,
    )

    expect(screen.getByTestId('job-card-publication-conversion')).toHaveClass(
      'tm-text-emotion-warning-emphasis',
    )
    expect(screen.getByTestId('job-response-rate-status-icon')).toHaveAttribute('data-status', 'below')
  })
})

describe('PublicationHoverCard', () => {
  async function openCard(
    props: Partial<Parameters<typeof PublicationHoverCard>[0]> = {},
  ) {
    const user = userEvent.setup()
    render(
      <PublicationHoverCard
        dropdownTestId="job-card-publication-dropdown"
        trigger={<span>Jobs.cz</span>}
        {...props}
      >
        <PublicationDetails publication={publication} onViewAdvertisement={props.onViewAdvertisement} />
      </PublicationHoverCard>,
    )
    await user.hover(screen.getByText('Jobs.cz'))
    return screen.findByTestId('job-card-publication-dropdown')
  }

  it('sets a fixed popover width and shows Prodloužit and Zvýraznit in a row when requested', async () => {
    const onProlong = vi.fn()
    const onHighlight = vi.fn()
    const dropdown = await openCard({
      showProlong: true,
      showHighlight: true,
      onProlong,
      onHighlight,
    })

    // `max-w` alone is only a cap: the panel is `tm-w-max`, so width must be set explicitly.
    expect(dropdown).toHaveClass('!tm-w-popover')
    expect(dropdown.firstElementChild).toHaveClass('tm-w-full')

    const actions = screen.getByTestId('job-card-publication-actions')
    expect(actions).toHaveClass('tm-flex-row')
    expect(within(actions).queryByRole('button', { name: 'Zobrazit inzerát' })).not.toBeInTheDocument()

    const prolong = within(actions).getByRole('button', { name: 'Prodloužit' })
    const highlight = within(actions).getByRole('button', { name: 'Zvýraznit' })
    expect(prolong).toHaveClass('tm-min-h-8')
    expect(highlight).toHaveClass('tm-min-h-8')

    fireEvent.click(prolong)
    fireEvent.click(highlight)
    expect(onProlong).toHaveBeenCalledOnce()
    expect(onHighlight).toHaveBeenCalledOnce()
  })

  it('hides the action row when neither button is requested', async () => {
    await openCard()

    expect(screen.queryByTestId('job-card-publication-actions')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Prodloužit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Zvýraznit' })).not.toBeInTheDocument()
    expect(screen.getByTestId('job-card-publication-view-advertisement')).toBeInTheDocument()
  })

  it('shows Znovuvystavit inzerát only when requested for an ended publication', async () => {
    const onRepublish = vi.fn()
    await openCard({ showRepublish: true, onRepublish })

    const republish = screen.getByTestId('job-card-publication-republish')
    expect(republish).toHaveTextContent('Znovuvystavit inzerát')
    expect(screen.queryByRole('button', { name: 'Prodloužit' })).not.toBeInTheDocument()
    fireEvent.click(republish)
    expect(onRepublish).toHaveBeenCalledOnce()
  })

  it('can show only Zvýraznit', async () => {
    await openCard({ showHighlight: true, onHighlight: vi.fn() })

    const actions = screen.getByTestId('job-card-publication-actions')
    expect(within(actions).queryByRole('button', { name: 'Prodloužit' })).not.toBeInTheDocument()
    expect(within(actions).getByRole('button', { name: 'Zvýraznit' })).toBeInTheDocument()
  })
})
