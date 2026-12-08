import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AdvertisementStats } from './AdvertisementStats'
import { formatCount } from './lib/format'

describe('AdvertisementStats', () => {
  it('shows view count and a chevron as one primary link', () => {
    render(<AdvertisementStats viewCount={2610} onStatistics={vi.fn()} onDetail={vi.fn()} />)

    const root = screen.getByTestId('job-card-advertisement-stats')
    const views = screen.getByTestId('job-card-advertisement-aggregate-views')
    const detail = screen.getByTestId('job-card-advertisement-detail-action')

    expect(root.className).toContain('tm-w-full')
    expect(root.className).toContain('tm-items-center')
    expect(root.className).toContain('tm-mt-0')
    expect(root.className).toContain('tm-pt-4')
    expect(root.className).toContain('md:tm-mt-auto')
    expect(detail).toContainElement(views)
    expect(detail).toHaveTextContent(/2\s*610/)
    expect(detail).not.toHaveTextContent('Přehled')
    expect(detail).toHaveAccessibleName(`${formatCount(2610)} zhlédnutí`)
    expect(within(detail).getAllByTestId('icon').map((icon) => icon.getAttribute('data-icon-name'))).toEqual([
      'eye',
      'chevron-right',
    ])
    expect(detail.className).toContain('tm-text-action-link-default')
    expect(detail.className).toContain('tm-font-normal')
    expect(detail.className).not.toContain('tm-text-action-link-secondary-default')
    expect(screen.queryByRole('separator', { hidden: true })).not.toBeInTheDocument()
  })

  it('shows a chevron-only Přehled link when viewCount is missing', () => {
    render(<AdvertisementStats onDetail={vi.fn()} />)

    const detail = screen.getByTestId('job-card-advertisement-detail-action')

    expect(screen.queryByTestId('job-card-advertisement-aggregate-views')).not.toBeInTheDocument()
    expect(screen.queryByRole('separator', { hidden: true })).not.toBeInTheDocument()
    expect(detail).not.toHaveTextContent('Přehled')
    expect(detail).toHaveAccessibleName('Přehled')
    expect(within(detail).getByTestId('icon')).toHaveAttribute('data-icon-name', 'chevron-right')
    expect(detail.className).toContain('tm-text-action-link-default')
  })

  it('renders JobResponseRateBadge immediately to the right of the stats link', () => {
    render(
      <AdvertisementStats
        viewCount={2610}
        onDetail={vi.fn()}
        responseRate={{ status: 'expected' }}
      />,
    )

    const detail = screen.getByTestId('job-card-advertisement-detail-action')
    const badge = screen.getByTestId('job-response-rate-badge')

    expect(badge).toHaveAttribute('data-status', 'expected')
    expect(detail.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('does not render the badge when responseRate is omitted', () => {
    render(<AdvertisementStats viewCount={2610} onDetail={vi.fn()} />)

    expect(screen.queryByTestId('job-response-rate-badge')).not.toBeInTheDocument()
  })

  it('shows a small Prodloužit button right of the stats link only when requested', async () => {
    const user = userEvent.setup()
    const onProlong = vi.fn()
    const { rerender } = render(<AdvertisementStats viewCount={2610} onDetail={vi.fn()} />)
    expect(screen.queryByTestId('job-card-disappearance-prolong')).not.toBeInTheDocument()

    rerender(
      <AdvertisementStats
        viewCount={2610}
        onDetail={vi.fn()}
        action="prolong"
        onAction={onProlong}
      />,
    )
    const prolong = screen.getByTestId('job-card-disappearance-prolong')
    const detail = screen.getByTestId('job-card-advertisement-detail-action')

    expect(prolong).toHaveTextContent('Prodloužit')
    expect(prolong).toHaveClass('!tm-min-h-7', '!tm-px-3')
    expect(prolong).toHaveClass('tm-ml-auto')
    expect(detail).not.toHaveClass('tm-ml-auto')
    expect(detail.compareDocumentPosition(prolong) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    await user.click(prolong)
    expect(onProlong).toHaveBeenCalledOnce()
  })

  it('places Prodloužit after the response-rate badge', () => {
    render(
      <AdvertisementStats
        viewCount={2610}
        onDetail={vi.fn()}
        responseRate={{ status: 'above' }}
        action="prolong"
        onAction={vi.fn()}
      />,
    )

    const badge = screen.getByTestId('job-response-rate-badge')
    const prolong = screen.getByTestId('job-card-disappearance-prolong')

    expect(badge.compareDocumentPosition(prolong) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows a primary Znovuvystavit button on the right for an ended advertisement', async () => {
    const user = userEvent.setup()
    const onRepublish = vi.fn()
    render(
      <AdvertisementStats
        viewCount={2610}
        onDetail={vi.fn()}
        action="republish"
        onAction={onRepublish}
      />,
    )

    const republish = screen.getByTestId('job-card-advertisement-republish')
    expect(republish).toHaveTextContent('Znovuvystavit')
    expect(republish).toHaveClass('tm-bg-action-primary-default', 'tm-ml-auto')
    expect(screen.queryByTestId('job-card-disappearance-prolong')).not.toBeInTheDocument()

    await user.click(republish)
    expect(onRepublish).toHaveBeenCalledOnce()
  })

  it('calls onDetail when both handlers are provided', async () => {
    const user = userEvent.setup()
    const onStatistics = vi.fn()
    const onDetail = vi.fn()
    render(<AdvertisementStats viewCount={2610} onStatistics={onStatistics} onDetail={onDetail} />)

    await user.click(screen.getByTestId('job-card-advertisement-detail-action'))

    expect(onDetail).toHaveBeenCalledOnce()
    expect(onStatistics).not.toHaveBeenCalled()
  })

  it('falls back to onStatistics when onDetail is omitted', async () => {
    const user = userEvent.setup()
    const onStatistics = vi.fn()
    render(<AdvertisementStats viewCount={2610} onStatistics={onStatistics} />)

    await user.click(screen.getByTestId('job-card-advertisement-aggregate-views'))

    expect(onStatistics).toHaveBeenCalledOnce()
  })
})
