import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EmptyState, EMPTY_STATE_COPY } from './EmptyState'

const CTA_VARIANTS = ['open', 'published'] as const
const NO_CTA_VARIANTS = ['unpublished', 'draft', 'archived'] as const

describe('EmptyState', () => {
  it('defaults to the open-tab copy and a create-job CTA', async () => {
    const user = userEvent.setup()
    const onCreateJob = vi.fn()

    render(<EmptyState onCreateJob={onCreateJob} />)

    expect(
      screen.getByRole('heading', { name: EMPTY_STATE_COPY.open.title }),
    ).toBeInTheDocument()
    expect(screen.getByText(EMPTY_STATE_COPY.open.description)).toBeInTheDocument()
    expect(screen.getByTestId('empty-state-illustration')).toBeInTheDocument()

    const cta = screen.getByRole('button', { name: EMPTY_STATE_COPY.open.cta })
    expect(cta).toHaveClass('tm-bg-action-primary-default')

    await user.click(cta)
    expect(onCreateJob).toHaveBeenCalledOnce()
  })

  it.each(CTA_VARIANTS)('shows create-job CTA for the %s variant', async (variant) => {
    const user = userEvent.setup()
    const onCreateJob = vi.fn()
    const copy = EMPTY_STATE_COPY[variant]

    render(<EmptyState variant={variant} onCreateJob={onCreateJob} />)

    expect(screen.getByRole('heading', { name: copy.title })).toBeInTheDocument()
    expect(screen.getByText(copy.description)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: copy.cta })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: copy.cta }))
    expect(onCreateJob).toHaveBeenCalledOnce()
  })

  it.each(NO_CTA_VARIANTS)(
    'hides the create-job button for the %s variant even when onCreateJob is passed',
    (variant) => {
      const copy = EMPTY_STATE_COPY[variant]

      render(<EmptyState variant={variant} onCreateJob={vi.fn()} />)

      expect(screen.getByRole('heading', { name: copy.title })).toBeInTheDocument()
      expect(screen.getByText(copy.description)).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Vytvořit nábor' })).not.toBeInTheDocument()
    },
  )

  it('exposes a status region for the empty listing', () => {
    render(<EmptyState />)

    expect(screen.getByRole('status')).toHaveAttribute('data-testid', 'empty-state')
  })
})
