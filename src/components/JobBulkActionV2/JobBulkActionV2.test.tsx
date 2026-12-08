import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { JobBulkActionV2 } from './JobBulkActionV2'

describe('JobBulkActionV2', () => {
  it('renders a secondary enable link without an icon when inactive', async () => {
    const user = userEvent.setup()
    const onTurnOn = vi.fn()

    render(<JobBulkActionV2 onTurnOn={onTurnOn} />)

    const turnOn = screen.getByRole('button', { name: 'Zapnout hromadné akce' })
    expect(turnOn).toHaveAttribute('data-testid', 'job-bulk-action-v2-turn-on')
    expect(turnOn.className).toContain('tm-text-action-link-secondary-default')
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-bulk-action')).not.toBeInTheDocument()

    await user.click(turnOn)
    expect(onTurnOn).toHaveBeenCalledTimes(1)
  })

  it('renders the JobBulkAction bar and hides the enable link when active', () => {
    render(<JobBulkActionV2 active selectedCount={0} totalCount={3} />)

    expect(screen.queryByRole('button', { name: 'Zapnout hromadné akce' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('job-bulk-action-v2-turn-on')).not.toBeInTheDocument()
    expect(screen.getByTestId('job-bulk-action')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Vybrat vše' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Archivovat' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Předat nábor' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Vypnout hromadné úpravy' })).toBeInTheDocument()
  })
})
