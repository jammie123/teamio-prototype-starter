import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { PublicationDetails, PublicationHoverCard } from './PublicationHoverCard'
import { PublicationHighlights, PublicationItem } from './PublicationItem'
import type { JobPublication, JobPublicationHighlight } from './types'

const jobsCz: JobPublication = {
  id: 'jobs',
  channel: 'Jobs.cz',
  startDate: '1. 1. 2026',
  endDate: '1. 2. 2026',
  viewCount: 1840,
  reactionCount: 34,
}

const jobstip: JobPublicationHighlight = {
  id: 'jobstip',
  name: 'Jobstip',
  startDate: '8. 6.',
  endDate: '30. 9. 2026',
  viewCount: 699,
  reactionCount: 13,
}

const topovano: JobPublicationHighlight = {
  id: 'top',
  name: 'Topováno',
  startDate: '22. 6.',
  endDate: '30. 9. 2026',
  viewCount: 331,
  reactionCount: 6,
}

const highlights = [jobstip, topovano]

const meta = {
  title: 'Jobs/Job Card/V60/Subkomponenty/PublicationHoverCard',
  component: PublicationHoverCard,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      // Karta se otevírá přes `play`, proto se příběh v dokumentaci renderuje v iframe.
      story: { inline: false, iframeHeight: 420 },
      description: {
        component:
          'Hover karta portálu (`PublicationHoverCard`) – zobrazí se po najetí na název portálu nebo zvýraznění. Každý příběh ji otevře automaticky přes `play`.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="tm-min-h-80 tm-bg-cover-light tm-p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PublicationHoverCard>

export default meta
type Story = StoryObj<typeof meta>

const onViewAdvertisement = fn()
const onProlong = fn()
const onHighlight = fn()
const onRepublish = fn()

async function openDropdown(canvasElement: HTMLElement, triggerTestId: string, dropdownTestId: string) {
  const canvas = within(canvasElement)
  await userEvent.hover(canvas.getByTestId(triggerTestId))
  return canvas.findByTestId(dropdownTestId)
}

/** Běžící portál bez doplňkových akcí – jen detail a tlačítko pro zobrazení inzerátu. */
export const RunningPortal: Story = {
  name: 'Běžící portál',
  render: () => (
    <PublicationItem
      publication={jobsCz}
      status="active"
      dateLabel="do 30. 9."
      showHighlight={false}
      onViewAdvertisement={onViewAdvertisement}
    />
  ),
  play: async ({ canvasElement }) => {
    const dropdown = await openDropdown(
      canvasElement,
      'job-card-publication-channel',
      'job-card-publication-dropdown',
    )
    await expect(dropdown).toBeVisible()
    await expect(within(dropdown).getByTestId('job-card-publication-stats')).toBeVisible()
    await expect(within(dropdown).queryByTestId('job-card-publication-actions')).toBeNull()
    await expect(within(dropdown).queryByTestId('job-card-publication-status-info')).toBeNull()
  },
}

/** Portál s Jobstip a Topováno – kompaktní řádky názvu a data, souhrnné statistiky a Zvýraznit. */
export const RunningPortalWithRunningHighlight: Story = {
  name: 'Běžící portál s běžícím zvýrazněním',
  render: () => (
    <span className="tm-inline-flex tm-flex-wrap tm-items-center tm-gap-1">
      <PublicationItem
        publication={jobsCz}
        status="active"
        dateLabel="do 1. 2."
        highlights={highlights}
        showHighlight
        onViewAdvertisement={onViewAdvertisement}
        onHighlight={onHighlight}
      />
      <PublicationHighlights
        publication={jobsCz}
        highlights={highlights}
        showHighlight
        onViewAdvertisement={onViewAdvertisement}
        onHighlight={onHighlight}
      />
    </span>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.hover(canvas.getAllByTestId('job-card-publication-highlight-name')[0])
    const dropdown = await canvas.findByTestId('job-card-publication-highlight-dropdown')
    await expect(dropdown).toBeVisible()
    await expect(within(dropdown).getAllByTestId('job-card-publication-highlight-period')).toHaveLength(2)
    await expect(within(dropdown).getByTestId('job-card-publication-stats')).toBeVisible()
    await expect(within(dropdown).getByRole('button', { name: 'Zvýraznit' })).toBeVisible()
  },
}

/** Ukončený portál – „Ukončeno k datu“, období a statistiky za celou dobu běhu. Karta nabízí Znovuvystavit inzerát. */
export const EndedPortal: Story = {
  name: 'Ukončený portál',
  render: () => (
    <PublicationItem
      publication={{ ...jobsCz, startDate: '1. 8. 2026', endDate: '15. 8. 2026' }}
      status="expired"
      dateLabel="ukončeno 15. 8."
      showHighlight={false}
      onViewAdvertisement={onViewAdvertisement}
      onRepublish={onRepublish}
    />
  ),
  play: async ({ canvasElement }) => {
    const dropdown = await openDropdown(
      canvasElement,
      'job-card-publication-channel',
      'job-card-publication-dropdown',
    )
    await expect(dropdown).toBeVisible()
    await expect(within(dropdown).getByTestId('job-card-publication-dropdown-period')).toHaveTextContent(
      '15. 8. 2026',
    )
    await expect(within(dropdown).getByTestId('job-card-publication-status-info')).toHaveTextContent(
      'Ukončeno 15. 8. 2026',
    )
    await expect(within(dropdown).getByRole('button', { name: 'Znovuvystavit inzerát' })).toBeVisible()
  },
}

/** Blíží se konec inzerce – karta ukazuje „Končí za N dní“ a nabízí Prodloužit. */
export const EndingSoon: Story = {
  name: 'Blíží se konec inzerce',
  render: () => (
    <PublicationItem
      publication={{ ...jobsCz, endDate: '30. 9. 2026' }}
      status="endingSoon"
      dateLabel="do 30. 9."
      now={new Date(2026, 8, 27)}
      showHighlight={false}
      showProlong
      onViewAdvertisement={onViewAdvertisement}
      onProlong={onProlong}
    />
  ),
  play: async ({ canvasElement }) => {
    const dropdown = await openDropdown(
      canvasElement,
      'job-card-publication-channel',
      'job-card-publication-dropdown',
    )
    await expect(within(dropdown).getByTestId('job-card-publication-status-info')).toHaveTextContent(
      'Končí za 3 dny',
    )
    const actions = within(dropdown).getByTestId('job-card-publication-actions')
    await expect(within(actions).getByRole('button', { name: 'Prodloužit' })).toBeVisible()
    await expect(within(actions).queryByRole('button', { name: 'Zvýraznit' })).toBeNull()
  },
}

/** Běžící portál, který lze zvýraznit (Jobs.cz, Prace.cz, Atmoskop) – karta nabízí tlačítko Zvýraznit. */
export const RunningPortalWithHighlightButton: Story = {
  name: 'Běžící portál se zvýrazněním (tlačítko)',
  render: () => (
    <PublicationItem
      publication={jobsCz}
      status="active"
      dateLabel="do 30. 9."
      showHighlight
      onViewAdvertisement={onViewAdvertisement}
      onHighlight={onHighlight}
    />
  ),
  play: async ({ canvasElement }) => {
    const dropdown = await openDropdown(
      canvasElement,
      'job-card-publication-channel',
      'job-card-publication-dropdown',
    )
    const actions = within(dropdown).getByTestId('job-card-publication-actions')
    await expect(within(actions).getByRole('button', { name: 'Zvýraznit' })).toBeVisible()
    await expect(within(actions).queryByRole('button', { name: 'Prodloužit' })).toBeNull()
  },
}

const praceZaRohemBase: Omit<JobPublication, 'reactionCount' | 'responseRate'> = {
  id: 'pzr',
  channel: 'Práce za rohem',
  startDate: '30. 10. 2026',
  endDate: '14. 3. 2027',
  viewCount: 1044,
}

const responseRateExamples: { label: string; publication: JobPublication }[] = [
  {
    label: 'Nad průměrem',
    publication: {
      ...praceZaRohemBase,
      reactionCount: 52,
      responseRate: { status: 'above', typicalMin: 2.5, typicalMax: 4.6 },
    },
  },
  {
    label: 'V normě',
    publication: {
      ...praceZaRohemBase,
      reactionCount: 35,
      responseRate: { status: 'expected', typicalMin: 2.5, typicalMax: 4.6 },
    },
  },
  {
    label: 'Pod průměrem',
    publication: {
      ...praceZaRohemBase,
      reactionCount: 17,
      responseRate: { status: 'below', typicalMin: 2.5, typicalMax: 4.6 },
    },
  },
]

/** Hover karta se srovnáním míry reakce (Nad průměrem / V normě / Pod průměrem). */
export const WithResponseRate: Story = {
  name: 'S mírou reakce (3 stavy)',
  render: () => (
    <div className="tm-flex tm-flex-wrap tm-items-start tm-gap-6">
      {responseRateExamples.map(({ label, publication }) => (
        <div key={label} className="tm-flex tm-flex-col tm-gap-3">
          <div className="tm-text-13 tm-font-semibold tm-uppercase tm-tracking-wide tm-text-secondary-default">
            {label}
          </div>
          <div className="tm-w-popover tm-rounded-lg tm-border tm-border-solid tm-border-secondary tm-bg-white tm-p-4 tm-shadow-lg">
            <PublicationDetails
              publication={publication}
              status="active"
              onViewAdvertisement={onViewAdvertisement}
            />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByTestId('job-card-publication-stats')).toHaveLength(3)
    await expect(canvas.getAllByTestId('job-card-publication-response-rate')).toHaveLength(3)
    await expect(canvas.getAllByTestId('job-response-rate-status-icon')).toHaveLength(3)
  },
}
