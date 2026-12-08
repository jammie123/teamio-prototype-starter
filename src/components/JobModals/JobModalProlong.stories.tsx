import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button'
import { JobModalProlong } from './JobModalProlong'
import {
  additionalPlaces,
  creditsOnlyPlaces,
  pausedKusovkaPlaces,
  placesByAdvertisementId,
  sampleAdvertisements,
  samplePlaces,
} from './fixtures'

const meta = {
  id: 'jobs-jobmodals-prolong',
  title: 'Jobs/JobModals/Prolong',
  component: JobModalProlong,
  args: {
    places: samplePlaces,
    additionalPlaces,
    onConfirm: fn(),
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof JobModalProlong>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    trigger: <Button>Prodloužit a znovu vystavit</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Prodloužit a znovu vystavit' }))
    const dialog = await within(document.body).findByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Prodloužit a znovu vystavit')
    await expect(dialog).toHaveAccessibleDescription(
      'Vyberte, kde se má nabídka znovu zobrazit nebo kde se má prodloužit.',
    )
  },
}

export const DefaultOpen: Story = {
  args: {
    defaultOpen: true,
  },
}

export const CreditsOnly: Story = {
  args: {
    defaultOpen: true,
    places: creditsOnlyPlaces,
    additionalPlaces,
  },
}

export const KusovkyPauznutyInzerat: Story = {
  name: 'Kusovky pauznutý inzerát',
  args: {
    defaultOpen: true,
    places: pausedKusovkaPlaces,
  },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog')
    await expect(within(dialog).getAllByTestId('job-modal-place-status').map((el) => el.textContent)).toEqual([
      'Pauznutý 11.1.2026',
      'Pauznutý 11.1.2026',
    ])
    await expect(within(dialog).getAllByText('Zbývá 5 dní')).toHaveLength(2)
    await expect(within(dialog).getAllByText('zdarma')).toHaveLength(2)
  },
}

export const MultipleAdvertisements: Story = {
  args: {
    defaultOpen: true,
    isMultipleAdvertisements: true,
    advertisementSections: [
      {
        advertisement: sampleAdvertisements[0],
        places: placesByAdvertisementId['ad-1'],
        additionalPlaces,
      },
      {
        advertisement: sampleAdvertisements[1],
        places: placesByAdvertisementId['ad-2'],
      },
    ],
  },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog')
    await expect(within(dialog).getAllByTestId('job-modal-places-table')).toHaveLength(1)
    await expect(within(dialog).getByRole('columnheader', { name: 'Název inzerátu' })).toBeInTheDocument()
    await expect(
      within(dialog).queryByRole('button', { name: 'Zobrazit další portály' }),
    ).not.toBeInTheDocument()
  },
}

export const AdditionalPlacesOpen: Story = {
  args: {
    defaultOpen: true,
    additionalPlaces,
  },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Zobrazit další portály' }))
    await expect(within(dialog).getByRole('button', { name: 'Skrýt tyto portály' })).toBeInTheDocument()
    await expect(within(dialog).getAllByTestId('job-modal-places-table')).toHaveLength(1)
    await expect(within(dialog).getByRole('checkbox', { name: 'Atmoskop' })).toBeInTheDocument()
  },
}
