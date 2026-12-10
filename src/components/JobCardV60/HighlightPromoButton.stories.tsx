import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { HighlightPromoButton } from './HighlightPromoButton'

const meta = {
  title: 'Jobs/Job Card/V60/Subkomponenty/HighlightPromoButton',
  component: HighlightPromoButton,
  tags: ['!autodocs'],
  args: {
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div className="tm-inline-block tm-bg-cover-light tm-p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HighlightPromoButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Kompaktní tlačítko',
}
