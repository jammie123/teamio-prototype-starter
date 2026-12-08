import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AdvertisementStats } from './AdvertisementStats'

const meta = {
  title: 'Jobs/Job Card/V50/Subkomponenty/AdvertisementStats',
  component: AdvertisementStats,
  tags: ['!autodocs'],
  args: {
    viewCount: 2610,
    onStatistics: fn(),
    onDetail: fn(),
  },
  decorators: [
    (Story) => (
      <div className="tm-w-[450px] tm-bg-cover-light tm-p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AdvertisementStats>

export default meta
type Story = StoryObj<typeof meta>

export const WithViews: Story = {
  name: 'Zhlédnutí a chevron',
}

export const WithoutViews: Story = {
  name: 'Jen chevron',
  args: { viewCount: undefined },
}

export const WithResponseRate: Story = {
  name: 'Se statistikami a badge',
  args: {
    responseRate: { status: 'expected' },
  },
}

export const WithProlong: Story = {
  name: 'Prodloužit a badge',
  args: {
    action: 'prolong',
    onAction: fn(),
    responseRate: { status: 'below' },
  },
}
