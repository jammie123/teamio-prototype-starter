import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from '../Tabs'
import { JobPageHeaderV2 } from './JobPageHeaderV2'

describe('JobPageHeaderV2', () => {
  it('renders the Nábory heading, job tabs, and split add action without a bulk toggle', async () => {
    const user = userEvent.setup()
    const onAddJob = vi.fn()
    const onAddBrigade = vi.fn()

    render(
      <Tabs defaultValue="open">
        <JobPageHeaderV2 onAddJob={onAddJob} onAddBrigade={onAddBrigade} />
      </Tabs>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Nábory' })).toBeInTheDocument()
    expect(screen.getByRole('tablist', { name: 'Filtry náborů' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Otevřený' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hromadné akce' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Vypnout hromadné úpravy' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Přidat nábor' }))
    expect(onAddJob).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Další možnosti přidání' }))
    expect(screen.getByRole('option', { name: 'Přidat brigádu' })).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: 'Přidat brigádu' }))
    expect(onAddBrigade).toHaveBeenCalledTimes(1)
  })

  it('renders jobCount in the title and tabCounts on default tabs', () => {
    render(
      <Tabs defaultValue="open">
        <JobPageHeaderV2
          jobCount={12}
          tabCounts={{ open: 5, published: 3, unpublished: 2, draft: 1, archived: 1 }}
        />
      </Tabs>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Nábory (12)' })).toBeInTheDocument()
    expect(screen.getByRole('banner', { name: 'Nábory' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Otevřený/ })).toHaveTextContent('5')
    expect(screen.getByRole('tab', { name: /Zveřejněný/ })).toHaveTextContent('3')
  })
})
