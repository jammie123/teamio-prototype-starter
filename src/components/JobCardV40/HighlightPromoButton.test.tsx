import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HighlightPromoButton } from './HighlightPromoButton'

describe('HighlightPromoButton', () => {
  it('renders the default label as a button', () => {
    render(<HighlightPromoButton />)

    const button = screen.getByRole('button', { name: 'Máte málo reakcí?' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-testid', 'job-card-highlight-promo')
  })

  it('accepts a custom label', () => {
    render(<HighlightPromoButton label="Získat víc reakcí" />)

    expect(screen.getByRole('button', { name: 'Získat víc reakcí' })).toBeInTheDocument()
  })

  it('calls onClick', async () => {
    const onClick = vi.fn()
    render(<HighlightPromoButton onClick={onClick} />)

    await userEvent.click(screen.getByRole('button', { name: 'Máte málo reakcí?' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
