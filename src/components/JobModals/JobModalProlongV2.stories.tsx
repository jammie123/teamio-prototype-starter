import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button'
import { JobModalProlongV2 } from './JobModalProlongV2'
import {
  additionalPlaces,
  creditsOnlyPlaces,
  pausedKusovkaPlaces,
  placesByAdvertisementId,
  sampleAdvertisements,
  samplePlaces,
} from './fixtures'

const meta = {
  id: 'jobs-jobmodals-prolong-v2',
  title: 'Jobs/JobModals/ProlongV2',
  component: JobModalProlongV2,
  args: {
    places: samplePlaces,
    additionalPlaces,
    onConfirm: fn(),
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof JobModalProlongV2>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    trigger: <Button>Prodloužit nebo znovuvystavit</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Prodloužit nebo znovuvystavit' }))
    const dialog = await within(document.body).findByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Prodloužit nebo znovuvystavit')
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
}
