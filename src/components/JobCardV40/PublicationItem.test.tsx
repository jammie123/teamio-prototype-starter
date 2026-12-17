import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PublicationHighlights, PublicationItem } from './PublicationItem'
import type { JobPublication } from './types'

const publication: JobPublication = {
  id: 'jobs',
  channel: 'Jobs.cz',
  startDate: '1. 9. 2026',
  endDate: '30. 9. 2026',
  viewCount: 1840,
}

describe('PublicationItem', () => {
  it('renders the portal name with a success dot and dotted underline when running', () => {
    render(<PublicationItem publication={publication} status="active" />)

    const item = screen.getByTestId('job-card-publication')
    expect(item).toHaveAttribute('data-status', 'active')
    expect(item.className).toContain('tm-px-2')
    expect(item.className).not.toContain('tm-border-secondary')
    expect(item.className).not.toContain('tm-rounded-full')
    const channel = screen.getByTestId('job-card-publication-channel')
    expect(channel).toHaveTextContent('Jobs.cz')
    expect(channel.className).toContain('tm-border-dotted')
    expect(channel.className).toContain('tm-font-medium')
    expect(screen.getByTestId('job-card-publication-dot').className).toContain(
      'tm-bg-emotion-success-emphasis',
    )
    expect(screen.queryByTestId('job-card-publication-dates')).not.toBeInTheDocument()
  })

  it('uses a warning dot when ending soon', () => {
    render(<PublicationItem publication={publication} status="endingSoon" dateLabel="do 30. 9." />)

    expect(screen.getByTestId('job-card-publication-dot').className).toContain(
      'tm-bg-emotion-warning-emphasis',
    )
    expect(screen.getByTestId('job-card-publication-dates')).toHaveTextContent('do 30. 9.')
  })

  it('mutes the name and uses a gray dot when ended', () => {
    render(<PublicationItem publication={publication} status="expired" dateLabel="ukončeno 15. 8." />)

    expect(screen.getByTestId('job-card-publication-dot').className).toContain('tm-bg-gray-300')
    expect(screen.getByTestId('job-card-publication-channel').className).toContain(
      'tm-text-secondary-default',
    )
    expect(screen.getByTestId('job-card-publication-dates')).toHaveTextContent('ukončeno 15. 8.')
  })

  it('can hide the status dot', () => {
    render(<PublicationItem publication={publication} status="active" showStatusDot={false} />)

    expect(screen.queryByTestId('job-card-publication-dot')).not.toBeInTheDocument()
  })
})

describe('PublicationHighlights', () => {
  it('prefixes a single highlight with + and renders a promotion badge with megaphone icon', () => {
    render(
      <PublicationHighlights
        publication={publication}
        highlights={[{ id: 'h', name: 'Jobstip', startDate: '8. 6.', endDate: '30. 9. 2026' }]}
      />,
    )

    const group = screen.getByTestId('job-card-publication-highlight')
    expect(group).toHaveTextContent(/^\+[\s\u200B]*Jobstip$/)
    const name = screen.getByTestId('job-card-publication-highlight-name')
    expect(name).toHaveTextContent('Jobstip')
    expect(name).toHaveClass(
      'tm-rounded-full',
      'tm-bg-emotion-promotion-background',
      'tm-text-emotion-promotion-emphasis',
    )
    expect(name.querySelector('[data-icon-name="megaphone"]')).toBeInTheDocument()
  })

  it('renders multiple highlights as separate badges without commas and uses top icon for Topováno', () => {
    render(
      <PublicationHighlights
        publication={publication}
        highlights={[
          { id: 'h1', name: 'Jobstip', startDate: '8. 6.', endDate: '30. 9. 2026' },
          { id: 'h2', name: 'Topováno', startDate: '22. 6.', endDate: '30. 9. 2026' },
        ]}
      />,
    )

    const group = screen.getByTestId('job-card-publication-highlight')
    expect(group.textContent).not.toContain(',')
    const badges = screen.getAllByTestId('job-card-publication-highlight-name')
    expect(badges).toHaveLength(2)
    expect(badges[0].querySelector('[data-icon-name="megaphone"]')).toBeInTheDocument()
    expect(badges[1].querySelector('[data-icon-name="arrow-up-to-line"]')).toBeInTheDocument()
  })
})
