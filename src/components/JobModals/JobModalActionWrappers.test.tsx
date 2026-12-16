import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { formatPublicationRange } from '../JobShared/advertisementSummary'
import { JobModalBoost } from './JobModalBoost'
import { JobModalProlong } from './JobModalProlong'
import { JobModalProlongV2 } from './JobModalProlongV2'
import { JobModalPublish } from './JobModalPublish'
import { JobModalTop } from './JobModalTop'
import { JobModalUnpublish } from './JobModalUnpublish'
import type { JobModalPublicationPlace } from './types'

const places: JobModalPublicationPlace[] = [
  {
    id: 'jobs',
    name: 'Jobs.cz',
    startDate: '12. 7. 2026',
    endDate: '30. 9. 2026',
    priceLabel: '1 290 Kč',
  },
]

function daysFromNow(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getDate()}. ${date.getMonth() + 1}. ${date.getFullYear()}`
}

const liveEndDate = daysFromNow(20)
const livePlaces: JobModalPublicationPlace[] = [
  {
    id: 'jobs-live',
    name: 'Jobs.cz',
    startDate: '12. 7. 2026',
    endDate: liveEndDate,
    priceLabel: '1 290 Kč',
  },
]

describe('JobModal action wrappers', () => {
  it.each([
    ['Ukončit vystavení', () => <JobModalUnpublish defaultOpen places={livePlaces} />],
    ['Prodloužit a znovu vystavit', () => <JobModalProlong defaultOpen places={places} />],
    ['Prodloužit nebo znovuvystavit', () => <JobModalProlongV2 defaultOpen places={places} />],
    ['Zveřejnit inzerát', () => <JobModalPublish defaultOpen places={places} />],
    ['Zvýraznit inzerát', () => <JobModalBoost defaultOpen />],
    ['Topovat', () => <JobModalTop defaultOpen />],
  ] as const)('renders default title %s', async (title, renderModal) => {
    render(renderModal())
    expect(await screen.findByRole('dialog')).toHaveAccessibleName(title)
  })

  it('uses default confirm labels', async () => {
    const { rerender } = render(<JobModalUnpublish defaultOpen places={livePlaces} />)
    expect(await screen.findByRole('button', { name: 'Ukončit vystavení' })).toBeInTheDocument()

    rerender(<JobModalProlong defaultOpen places={places} />)
    expect(await screen.findByRole('button', { name: 'Znovuvystavit inzeráty' })).toBeInTheDocument()

    rerender(<JobModalProlongV2 defaultOpen places={places} />)
    expect(await screen.findByRole('button', { name: 'Přejít na objednávku' })).toBeInTheDocument()

    rerender(<JobModalPublish defaultOpen places={places} />)
    expect(await screen.findByRole('button', { name: 'Zveřejnit' })).toBeInTheDocument()

    rerender(<JobModalBoost defaultOpen />)
    expect(await screen.findByRole('button', { name: 'Přejít k objednávce' })).toBeInTheDocument()

    rerender(<JobModalTop defaultOpen />)
    expect(await screen.findByRole('button', { name: 'Objednat' })).toBeInTheDocument()
  })

  it('keeps Cena off Unpublish, shows it on Prolong, and uses Inzerováno', async () => {
    const { rerender } = render(<JobModalUnpublish defaultOpen places={livePlaces} />)
    const unpublish = await screen.findByRole('dialog')
    expect(within(unpublish).queryByRole('columnheader', { name: 'Cena' })).not.toBeInTheDocument()
    expect(within(unpublish).queryByText('1 290 Kč')).not.toBeInTheDocument()
    expect(within(unpublish).getByRole('columnheader', { name: 'Inzerováno' })).toBeInTheDocument()
    expect(
      within(unpublish).getByText(formatPublicationRange('12. 7. 2026', liveEndDate)),
    ).toBeInTheDocument()
    expect(within(unpublish).queryByRole('columnheader', { name: 'Vystavení' })).not.toBeInTheDocument()
    expect(within(unpublish).queryByTestId('job-modal-places-summary')).not.toBeInTheDocument()

    rerender(<JobModalProlong defaultOpen places={places} />)
    const prolong = await screen.findByRole('dialog')
    expect(within(prolong).getByTestId('job-modal-places-summary')).toBeInTheDocument()
    expect(within(prolong).getByRole('columnheader', { name: 'Cena' })).toBeInTheDocument()
    expect(within(prolong).getByText('1 290 Kč')).toBeInTheDocument()
    expect(within(prolong).queryByRole('columnheader', { name: 'Stav' })).not.toBeInTheDocument()
    expect(within(prolong).getByRole('columnheader', { name: 'Inzerováno' })).toBeInTheDocument()
    expect(within(prolong).getByTestId('job-modal-place-status')).toBeInTheDocument()
    expect(within(prolong).getByRole('columnheader', { name: 'Nové období' })).toBeInTheDocument()
  })

  it('shows the Prolong perex and keeps Top and Boost title-only', async () => {
    const perex = 'Vyberte, kde se má nabídka znovu zobrazit nebo kde se má prodloužit.'

    const { rerender } = render(<JobModalProlong defaultOpen places={places} />)
    const prolong = await screen.findByRole('dialog')
    expect(prolong).toHaveAccessibleDescription(perex)
    expect(within(prolong).getByText(perex)).toBeInTheDocument()

    rerender(<JobModalTop defaultOpen />)
    const top = await screen.findByRole('dialog')
    expect(top).toHaveAccessibleName('Topovat')
    expect(top).not.toHaveAccessibleDescription()
    expect(within(top).queryByText(perex)).not.toBeInTheDocument()

    rerender(<JobModalBoost defaultOpen />)
    const boost = await screen.findByRole('dialog')
    expect(boost).toHaveAccessibleName('Zvýraznit inzerát')
    expect(boost).not.toHaveAccessibleDescription()
    expect(within(boost).queryByText(perex)).not.toBeInTheDocument()
  })

  it('renders a JOBSTIP card in Boost instead of the places table', async () => {
    render(<JobModalBoost defaultOpen />)
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByRole('heading', { name: 'Zvýraznit inzerát' })).toHaveClass(
      'tm-text-xl',
    )
    expect(within(dialog).getByText('JOBSTIP zvýraznění')).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Inzerát bude 3 dny umístěný vždy na prvních pozicích v relevantních výsledcích hledání na Jobs.cz. Inzerát může mít až o 500 % vyšší návštěvnost a až o 400 % více reakcí.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('checkbox', { name: 'JOBSTIP zvýraznění' })).toBeChecked()
    expect(within(dialog).getByTestId('job-portal-logo')).toHaveAttribute('data-logo-type', 'jobs-cz')
    expect(within(dialog).queryByTestId('job-modal-places-table')).not.toBeInTheDocument()
    expect(within(dialog).queryByTestId('job-modal-places-summary')).not.toBeInTheDocument()
  })

  it('renders a topping card with credits in Top instead of the places table', async () => {
    render(<JobModalTop defaultOpen />)
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByRole('heading', { name: 'Topovat' })).toHaveClass('tm-text-xl')
    expect(
      within(dialog).getByText('Jednorázové topování (aktualizace) inzerátu na Jobs.cz'),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText(
        'Váš inzerát vyskočí na horní pozici v příslušných výsledcích hledání na Jobs.cz. Na horní pozici pak zůstane, dokud nepřibudou novější inzeráty. Můžete tak získat až o 120 % shlédnutí víc.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('3 kredity')).toBeInTheDocument()
    expect(
      within(dialog).getByRole('checkbox', {
        name: 'Jednorázové topování (aktualizace) inzerátu na Jobs.cz',
      }),
    ).toBeChecked()
    expect(within(dialog).queryByTestId('job-modal-places-table')).not.toBeInTheDocument()
  })

  it('disables Boost confirm when the product card is unchecked', async () => {
    const user = userEvent.setup()
    render(<JobModalBoost defaultOpen />)
    const dialog = await screen.findByRole('dialog')
    const confirm = within(dialog).getByRole('button', { name: 'Přejít k objednávce' })

    expect(confirm).toBeEnabled()
    await user.click(within(dialog).getByRole('checkbox', { name: 'JOBSTIP zvýraznění' }))
    expect(confirm).toBeDisabled()
  })

  it('lets Prolong reveal extra portals with the default label', async () => {
    render(
      <JobModalProlong
        defaultOpen
        places={places}
        additionalPlaces={[
          { id: 'atmoskop', name: 'Atmoskop', startDate: '12. 7. 2026', endDate: '30. 9. 2026' },
        ]}
      />,
    )

    const reveal = await screen.findByRole('button', { name: 'Zobrazit další portály' })
    expect(reveal).toBeInTheDocument()
  })

  it('renders credit account select, highlight sub-rows, and 3-part summary in ProlongV2', async () => {
    render(
      <JobModalProlongV2
        defaultOpen
        places={[
          {
            id: 'jobs',
            name: 'Jobs.cz',
            startDate: '12. 7. 2026',
            endDate: liveEndDate,
            priceLabel: '1 290 Kč',
            credits: 12,
            highlights: [
              { type: 'jobstip', priceLabel: '1 490 Kč' },
              { type: 'topovani', credits: 3 },
              'lokality',
              'logo',
              'facebook',
            ],
          },
        ]}
      />,
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText('Konto kreditů')).toBeInTheDocument()
    expect(within(dialog).queryAllByTestId('job-modal-place-highlight-row')).toHaveLength(0)

    const toggleLink = within(dialog).getByTestId('job-modal-place-highlights-toggle')
    expect(toggleLink).toHaveTextContent('Zobrazit podrobnosti')
    fireEvent.click(toggleLink)

    expect(toggleLink).toHaveTextContent('Skrýt podrobnosti')
    expect(within(dialog).getAllByTestId('job-modal-place-highlight-row')).toHaveLength(5)
    expect(within(dialog).getByText('JobsTip')).toBeInTheDocument()
    expect(within(dialog).getByText('1 490 Kč')).toBeInTheDocument()
    expect(within(dialog).getByText('3 kreditů')).toBeInTheDocument()
    expect(within(dialog).getByText('Topování')).toBeInTheDocument()
    expect(within(dialog).getByText('Lokality')).toBeInTheDocument()
    expect(within(dialog).getByText('Logo')).toBeInTheDocument()
    expect(within(dialog).getByText('Zvýraznění na Facebooku')).toBeInTheDocument()
    expect(within(dialog).getByTestId('job-modal-places-summary')).toHaveTextContent(
      'celkem 1 vystavení · 15 kreditů · 2 780 Kč',
    )
  })

  it('applies responsive mobile card and desktop table utility classes in Prolong and ProlongV2', async () => {
    render(
      <JobModalProlongV2
        defaultOpen
        places={[
          {
            id: 'jobs',
            name: 'Jobs.cz',
            startDate: '12. 7. 2026',
            endDate: liveEndDate,
            highlights: ['topovani'],
          },
        ]}
      />,
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByTestId('job-modal-places-table')).toHaveClass(
      'tm-block',
      'md:tm-table',
    )
    expect(within(dialog).getByTestId('job-modal-place-row')).toHaveClass(
      'tm-grid',
      'md:tm-table-row',
    )
    fireEvent.click(within(dialog).getByTestId('job-modal-place-highlights-toggle'))
    expect(within(dialog).getByTestId('job-modal-place-highlight-row')).toHaveClass(
      'tm-inline-flex',
      'md:tm-table-row',
    )
    expect(within(dialog).getByTestId('job-modal-credit-account')).toHaveClass(
      'tm-w-full',
      'sm:tm-max-w-xs',
    )
  })
})
