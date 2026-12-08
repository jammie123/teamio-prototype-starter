import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { JobPortalLogo } from '../JobPortalLogo'
import { CardCheckbox } from './CardCheckbox'

const meta = {
  title: 'Components/CardCheckbox',
  component: CardCheckbox,
  args: {
    title: 'JOBSTIP zvýraznění',
    perex:
      'Inzerát bude 3 dny umístěný vždy na prvních pozicích v relevantních výsledcích hledání na Jobs.cz.',
    logo: <JobPortalLogo type="jobs-cz" title="" className="tm-size-8" />,
    onCheckedChange: fn(),
  },
} satisfies Meta<typeof CardCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: {
    checked: true,
  },
}

export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
}

export const WithoutPerex: Story = {
  args: {
    perex: undefined,
  },
}

export const WithoutLogo: Story = {
  args: {
    logo: undefined,
  },
}

export const WithPrice: Story = {
  args: {
    title: 'Jednorázové topování (aktualizace) inzerátu na Jobs.cz',
    perex:
      'Váš inzerát vyskočí na horní pozici v příslušných výsledcích hledání na Jobs.cz. Na horní pozici pak zůstane, dokud nepřibudou novější inzeráty.',
    price: '3 kredity',
  },
}
