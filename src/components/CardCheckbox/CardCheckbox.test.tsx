import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CardCheckbox } from './CardCheckbox'

describe('CardCheckbox', () => {
  it('renders title, perex, price and logo', () => {
    render(
      <CardCheckbox
        title="JOBSTIP zvýraznění"
        perex="Inzerát bude 3 dny na prvních pozicích."
        price="3 kredity"
        logo={<span data-testid="card-checkbox-logo">Jobs</span>}
      />,
    )

    expect(screen.getByText('JOBSTIP zvýraznění')).toBeInTheDocument()
    expect(screen.getByText('Inzerát bude 3 dny na prvních pozicích.')).toBeInTheDocument()
    expect(screen.getByText('3 kredity')).toBeInTheDocument()
    expect(screen.getByTestId('card-checkbox-logo')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'JOBSTIP zvýraznění' })).not.toBeChecked()
  })

  it('omits optional perex, price and logo', () => {
    render(<CardCheckbox title="Jen název" />)

    expect(screen.getByText('Jen název')).toBeInTheDocument()
    expect(screen.queryByText('3 kredity')).not.toBeInTheDocument()
    expect(screen.queryByTestId('card-checkbox-logo')).not.toBeInTheDocument()
  })

  it('toggles from the checkbox and from a click on the card', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()

    render(
      <CardCheckbox
        title="JOBSTIP zvýraznění"
        perex="Popis produktu"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'JOBSTIP zvýraznění' }))
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)

    onCheckedChange.mockClear()
    await user.click(screen.getByText('Popis produktu'))
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('uses the selected border when checked', () => {
    const { rerender } = render(
      <CardCheckbox title="JOBSTIP zvýraznění" checked={false} onCheckedChange={() => undefined} />,
    )

    expect(screen.getByTestId('card-checkbox')).toHaveClass(
      'tm-border-primary',
      'hover:tm-bg-interactive-active',
    )
    expect(screen.getByTestId('card-checkbox')).not.toHaveClass('tm-border-action-selected-default')
    expect(screen.getByTestId('card-checkbox')).not.toHaveClass('tm-bg-interactive-active')

    rerender(
      <CardCheckbox title="JOBSTIP zvýraznění" checked onCheckedChange={() => undefined} />,
    )

    expect(screen.getByRole('checkbox', { name: 'JOBSTIP zvýraznění' })).toBeChecked()
    expect(screen.getByTestId('card-checkbox')).toHaveClass(
      'tm-border-action-selected-default',
      'tm-bg-interactive-active',
    )
  })

  it('does not toggle when disabled', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()

    render(
      <CardCheckbox
        title="Nedostupné"
        perex="Nelze vybrat"
        checked={false}
        isDisabled
        onCheckedChange={onCheckedChange}
      />,
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Nedostupné' })
    expect(checkbox).toBeDisabled()
    expect(screen.getByTestId('card-checkbox')).toHaveClass('tm-opacity-50')

    await user.click(checkbox)
    await user.click(screen.getByText('Nelze vybrat'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})
