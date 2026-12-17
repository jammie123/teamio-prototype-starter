import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { JobPublicationCard } from './JobPublicationCard'

describe('JobPublicationCard', () => {
  it('renders with only the required name prop', () => {
    render(<JobPublicationCard name="Prace.cz" />)

    expect(screen.getByTestId('job-publication-card-name')).toHaveTextContent('Prace.cz')
    expect(screen.queryByTestId('job-publication-card-checkbox')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-logo')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-status')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-description')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-dates')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-cost')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-publication-card-services')).not.toBeInTheDocument()
  })

  it.each([
    ['running', 'běží'],
    ['endingSoon', 'brzy končí'],
    ['ended', 'ukončeno'],
    ['paused', 'Pauznutý'],
  ] as const)('renders status %s with default label %s', (status, expectedLabel) => {
    render(<JobPublicationCard name="Prace.cz" status={status} />)

    const pill = screen.getByTestId('job-publication-card-status')
    expect(pill).toHaveAttribute('data-status', status)
    expect(pill).toHaveTextContent(expectedLabel)
  })

  it('renders all optional fields and toggles checkbox on click', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()

    render(
      <JobPublicationCard
        name="Prace.cz"
        checked
        onCheckedChange={onCheckedChange}
        logo="prace"
        status="endingSoon"
        statusLabel="končí za 4 dny"
        description="Inzerát na hlavním portálu"
        advertisedDate="12. 7. – 21. 12. 2026"
        newAdvertisedDate="21. 12. 2026 – 19. 1. 2027"
        newPeriodBadge="+30 dní"
        credits={8}
        money="+ 990 Kč"
        additionalServices={[
          { label: 'Topování', costLabel: '2 kredity' },
          { label: 'Zvýraznění na Facebooku', costLabel: '990 Kč' },
        ]}
      />,
    )

    expect(screen.getByTestId('job-publication-card-logo')).toBeInTheDocument()
    expect(screen.getByTestId('job-publication-card-status')).toHaveTextContent('končí za 4 dny')
    expect(screen.getByTestId('job-publication-card-description')).toHaveTextContent(
      'Inzerát na hlavním portálu',
    )
    expect(screen.getByTestId('job-publication-card-advertised-date')).toHaveTextContent(
      '12. 7. – 21. 12. 2026',
    )
    expect(screen.getByTestId('job-publication-card-new-date')).toHaveTextContent(
      '21. 12. 2026 – 19. 1. 2027',
    )
    expect(screen.getByTestId('job-publication-card-new-period-badge')).toHaveTextContent('+30 dní')
    expect(screen.getByTestId('job-publication-card-credits')).toHaveTextContent('8 kreditů')
    expect(screen.getByTestId('job-publication-card-money')).toHaveTextContent('+ 990 Kč')
    expect(screen.getAllByTestId('job-publication-card-service')).toHaveLength(2)

    await user.click(screen.getByTestId('job-publication-card'))
    expect(onCheckedChange).toHaveBeenCalledWith(false)
  })
})
