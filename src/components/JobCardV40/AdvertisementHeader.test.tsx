import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AdvertisementHeader } from './AdvertisementHeader'

describe('AdvertisementHeader', () => {
  it('renders a mobile-only Běží success bar for a running advertisement and date on the right', () => {
    render(<AdvertisementHeader tone="success" dateInfo="1. 1. – 1. 2. 2026" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    const label = within(heading).getByTestId('job-card-advertisement-heading-label')
    const labelWrapper = label.parentElement as HTMLElement

    expect(label).toHaveTextContent('Běží')
    expect(label.className).toContain('tm-text-base')
    expect(label.className).toContain('tm-font-semibold')
    expect(label.className).toContain('tm-uppercase')
    expect(labelWrapper.className).toContain('md:tm-hidden')
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-dot'),
    ).not.toBeInTheDocument()
    expect(heading).toHaveTextContent('Běží 1. 1. – 1. 2. 2026')
    expect(heading.className).toContain('tm-rounded')
    expect(heading.className).toContain('tm-p-2')
    expect(heading.className).toContain('tm-bg-emotion-success-background')
    expect(heading.className).toContain('md:tm-bg-transparent')
    expect(heading.className).toContain('tm-text-emotion-success-emphasis')
    expect(heading.className).toContain('tm-justify-between')
    expect(heading.className).not.toContain('md:tm-justify-between')
  })

  it('renders nothing when there is neither label nor date (running in different periods)', () => {
    const { container } = render(<AdvertisementHeader tone="success" />)

    expect(container).toBeEmptyDOMElement()
  })

  it('places the date next to the label on one line', () => {
    render(<AdvertisementHeader tone="warning" label="Končí za 3 dny" dateInfo="1. 9. – 30. 9. 2026" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    const label = within(heading).getByTestId('job-card-advertisement-heading-label')
    const date = within(heading).getByTestId('job-card-advertisement-heading-date')

    expect(heading).toHaveTextContent('Končí za 3 dny 1. 9. – 30. 9. 2026')
    expect(heading.className).toContain('tm-flex-row')
    expect(heading.className).toContain('tm-w-full')
    expect(heading.className).toContain('tm-justify-between')
    expect(heading.className).toContain('md:tm-justify-between')
    expect(heading.className).toContain('md:tm-items-baseline')
    expect(heading.className).toContain('tm-text-emotion-warning-emphasis')
    expect(label.className).toContain('tm-font-semibold')
    expect(label.className).toContain('md:tm-uppercase')
    expect(within(heading).getByTestId('job-card-advertisement-heading-dot').className).toContain(
      'tm-rounded-full',
    )
    expect(label.compareDocumentPosition(date) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(date.className).toContain('tm-font-normal')
    expect(date.className).toContain('tm-text-secondary-default')
  })

  it('adds 8px padding and the warning background to a highlighted heading on mobile and desktop', () => {
    render(
      <AdvertisementHeader
        highlighted
        tone="warning"
        label="Končí za 3 dny"
        dateInfo="1. 9. – 30. 9. 2026"
      />,
    )

    const heading = screen.getByTestId('job-card-advertisement-heading')
    expect(heading).toHaveAttribute('data-highlighted', 'true')
    expect(heading.className).toContain('tm-p-2')
    expect(heading.className).toContain('tm-bg-emotion-warning-background')
    expect(heading.className).toContain('tm-text-base')
    expect(within(heading).getByTestId('job-card-advertisement-heading-label').className).toContain(
      'tm-text-base',
    )
    expect(within(heading).getByTestId('job-card-advertisement-heading-label').className).toContain(
      'tm-uppercase',
    )
    expect(within(heading).getByTestId('job-card-advertisement-heading-date').className).toContain(
      'tm-text-base',
    )
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-dot'),
    ).not.toBeInTheDocument()
    const icon = within(heading).getByTestId('job-card-advertisement-heading-icon')
    expect(icon).toHaveAttribute('data-icon-name', 'clock')
    expect(
      icon.compareDocumentPosition(
        within(heading).getByTestId('job-card-advertisement-heading-label'),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('has no padding or background without the highlight', () => {
    render(<AdvertisementHeader tone="warning" label="Expirováno před 20 dny" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    expect(heading).not.toHaveAttribute('data-highlighted')
    expect(heading.className).not.toContain('tm-p-2')
    expect(heading.className).not.toMatch(/tm-bg-/)
    expect(heading.className).toContain('tm-text-sm')
    expect(heading.className).not.toContain('tm-text-base')
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-icon'),
    ).not.toBeInTheDocument()
  })

  it('shows the label of ended advertisements in the muted tone with a gray mobile bar and no dot', () => {
    render(<AdvertisementHeader tone="ended" label="Expirováno" dateInfo="1. 8. – 15. 8. 2026" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    const label = within(heading).getByTestId('job-card-advertisement-heading-label')
    expect(label).toHaveTextContent('Expirováno')
    expect(label.className).toContain('tm-text-base')
    expect(label.className).toContain('tm-font-semibold')
    expect(label.className).toContain('tm-uppercase')
    expect(heading.className).toContain('tm-rounded')
    expect(heading.className).toContain('tm-p-2')
    expect(heading.className).toContain('tm-bg-teamio-dark/5')
    expect(heading.className).toContain('md:tm-bg-transparent')
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-dot'),
    ).not.toBeInTheDocument()
    expect(heading).toHaveTextContent('Expirováno 1. 8. – 15. 8. 2026')
    expect(heading.className).toContain('tm-text-secondary-default')
  })

  it('shows the label when there is no date and uses gray mobile bar for Ukončené vystavování', () => {
    render(<AdvertisementHeader tone="ended" label="Ukončené vystavování" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    const label = within(heading).getByTestId('job-card-advertisement-heading-label')
    expect(label).toHaveTextContent('Ukončené vystavování')
    expect(label.className).toContain('tm-text-base')
    expect(label.className).toContain('tm-font-semibold')
    expect(label.className).toContain('tm-uppercase')
    expect(heading.className).toContain('tm-rounded')
    expect(heading.className).toContain('tm-p-2')
    expect(heading.className).toContain('tm-bg-teamio-dark/5')
    expect(heading.className).toContain('md:tm-bg-transparent')
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-dot'),
    ).not.toBeInTheDocument()
    expect(
      within(heading).queryByTestId('job-card-advertisement-heading-date'),
    ).not.toBeInTheDocument()
  })

  it('mutes not-yet-published headers', () => {
    render(<AdvertisementHeader tone="neutral" label="Zatím nevystavený inzerát" />)

    const heading = screen.getByTestId('job-card-advertisement-heading')
    expect(heading).toHaveTextContent('Zatím nevystavený inzerát')
    expect(heading.className).toContain('tm-text-secondary-default')
    expect(within(heading).getByTestId('job-card-advertisement-heading-label').className).not.toContain(
      'tm-uppercase',
    )
  })
})
