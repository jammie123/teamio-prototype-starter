import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, within } from 'storybook/test'
import { EmptyState, EMPTY_STATE_COPY, type EmptyStateVariant } from './EmptyState'

const meta = {
  title: 'Jobs/EmptyState',
  component: EmptyState,
  args: {
    onCreateJob: fn(),
  },
  decorators: [
    (Story) => (
      <div className="tm-bg-cover-light tm-p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

async function expectEmptyState(
  canvasElement: HTMLElement,
  variant: EmptyStateVariant,
  hasCta: boolean,
) {
  const canvas = within(canvasElement)
  const empty = within(canvas.getByTestId('empty-state'))
  const copy = EMPTY_STATE_COPY[variant]

  await expect(empty.getByRole('heading', { name: copy.title })).toBeVisible()
  await expect(empty.getByText(copy.description)).toBeVisible()
  await expect(empty.getByTestId('empty-state-illustration')).toBeVisible()

  if (hasCta && 'cta' in copy) {
    await expect(empty.getByRole('button', { name: copy.cta })).toBeVisible()
  } else {
    await expect(empty.queryByRole('button', { name: 'Vytvořit nábor' })).toBeNull()
  }
}

export const Open: Story = {
  name: 'Otevřené',
  args: {
    variant: 'open',
  },
  play: async ({ canvasElement }) => {
    await expectEmptyState(canvasElement, 'open', true)
  },
}

export const Published: Story = {
  name: 'Zveřejněné',
  args: {
    variant: 'published',
  },
  play: async ({ canvasElement }) => {
    await expectEmptyState(canvasElement, 'published', true)
  },
}

export const Unpublished: Story = {
  name: 'Nezveřejněné',
  args: {
    variant: 'unpublished',
  },
  play: async ({ canvasElement }) => {
    await expectEmptyState(canvasElement, 'unpublished', false)
  },
}

export const Draft: Story = {
  name: 'Rozpracované',
  args: {
    variant: 'draft',
  },
  play: async ({ canvasElement }) => {
    await expectEmptyState(canvasElement, 'draft', false)
  },
}

export const Archived: Story = {
  name: 'Archivní',
  args: {
    variant: 'archived',
  },
  play: async ({ canvasElement }) => {
    await expectEmptyState(canvasElement, 'archived', false)
  },
}
