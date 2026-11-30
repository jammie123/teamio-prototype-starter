import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button'
import { HighlightPromoModal } from './HighlightPromoModal'

const meta = {
  id: 'jobs-jobmodals-highlight-promo',
  title: 'Jobs/JobModals/HighlightPromo',
  component: HighlightPromoModal,
  args: {
    onConfirm: fn(),
    onLater: fn(),
    onEditText: fn(),
    onFillSalary: fn(),
    onCompareSalary: fn(),
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof HighlightPromoModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    trigger: <Button>Máte málo reakcí?</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Máte málo reakcí?' }))
    const dialog = await within(document.body).findByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Získejte víc reakcí')
  },
}

export const DefaultOpen: Story = {
  args: {
    defaultOpen: true,
  },
}

export const TopSelected: Story = {
  name: 'Vybráno Topovat',
  args: {
    defaultOpen: true,
    defaultChoice: 'top',
  },
}
