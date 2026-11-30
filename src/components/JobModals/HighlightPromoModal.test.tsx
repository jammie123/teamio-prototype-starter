import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HighlightPromoModal } from './HighlightPromoModal'

describe('HighlightPromoModal', () => {
  it('renders title, description, both choices and the free tips', () => {
    render(<HighlightPromoModal defaultOpen />)

    expect(screen.getByRole('dialog', { name: 'Získejte víc reakcí' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Podle našich dat může zvýrazněný inzerát získat až o 500 % vyšší návštěvnost a až o 400 % více odpovědí.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Topovat inzerát/ })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: /Zvýraznit inzerát/ })).toBeChecked()
    expect(screen.getByText('Nejdřív zkuste zdarma')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Upravit text' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Doplnit mzdu' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Porovnat' })).toBeInTheDocument()
  })

  it('lists Zvýraznit inzerát first and preselected', () => {
    render(<HighlightPromoModal defaultOpen />)

    const radios = screen.getAllByRole('radio')
    expect(radios[0]).toHaveAccessibleName(/Zvýraznit inzerát/)
    expect(radios[0]).toBeChecked()
  })

  it('changes the primary button label with the selected choice', async () => {
    render(<HighlightPromoModal defaultOpen />)

    expect(screen.getByTestId('highlight-promo-confirm')).toHaveTextContent('Zvýraznit inzerát')

    await userEvent.click(screen.getByRole('radio', { name: /Topovat inzerát/ }))

    expect(screen.getByTestId('highlight-promo-confirm')).toHaveTextContent('Topovat inzerát')
  })

  it('confirms with the selected choice and closes', async () => {
    const onConfirm = vi.fn()
    render(<HighlightPromoModal defaultOpen defaultChoice="top" onConfirm={onConfirm} />)

    await userEvent.click(screen.getByTestId('highlight-promo-confirm'))

    expect(onConfirm).toHaveBeenCalledWith('top')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('calls onLater and closes', async () => {
    const onLater = vi.fn()
    render(<HighlightPromoModal defaultOpen onLater={onLater} />)

    await userEvent.click(screen.getByRole('button', { name: 'Později' }))

    expect(onLater).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('calls the free tip callbacks', async () => {
    const onEditText = vi.fn()
    const onFillSalary = vi.fn()
    const onCompareSalary = vi.fn()
    render(
      <HighlightPromoModal
        defaultOpen
        onEditText={onEditText}
        onFillSalary={onFillSalary}
        onCompareSalary={onCompareSalary}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Upravit text' }))
    await userEvent.click(screen.getByRole('button', { name: 'Doplnit mzdu' }))
    await userEvent.click(screen.getByRole('button', { name: 'Porovnat' }))

    expect(onEditText).toHaveBeenCalledTimes(1)
    expect(onFillSalary).toHaveBeenCalledTimes(1)
    expect(onCompareSalary).toHaveBeenCalledTimes(1)
  })

  it('supports a controlled choice', async () => {
    const onChoiceChange = vi.fn()
    render(<HighlightPromoModal defaultOpen choice="highlight" onChoiceChange={onChoiceChange} />)

    await userEvent.click(screen.getByRole('radio', { name: /Topovat inzerát/ }))

    expect(onChoiceChange).toHaveBeenCalledWith('top')
    expect(screen.getByRole('radio', { name: /Zvýraznit inzerát/ })).toBeChecked()
  })
})
