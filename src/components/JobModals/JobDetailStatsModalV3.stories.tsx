import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button'
import {
  buildMultiAdvertisementPlaceRows,
  jobDetailStatsFixtureForPeriod,
  multiAdvertisementFixtureForPeriod,
  sampleJobDetailStatsJobTitle,
  sampleJobDetailStatsPublishedAt,
  withJobDetailStatsResponseRates,
} from './jobDetailStatsFixtures'
import { JobDetailStatsModalV3 } from './JobDetailStatsModalV3'

const STORY_TODAY = new Date(2026, 10, 4)

const multiAdFixture = multiAdvertisementFixtureForPeriod(
  'sincePublication',
  sampleJobDetailStatsPublishedAt,
  STORY_TODAY,
)
const summaryWithRates = {
  ...multiAdFixture.summary,
  places: withJobDetailStatsResponseRates(multiAdFixture.summary.places),
}
const legacyFixture = jobDetailStatsFixtureForPeriod(
  'sincePublication',
  sampleJobDetailStatsPublishedAt,
  STORY_TODAY,
)

const meta = {
  id: 'jobs-jobmodals-detail-stats-v3',
  title: 'Jobs/JobModals/DetailStatsV3',
  component: JobDetailStatsModalV3,
  args: {
    jobId: 'job-pm-001',
    status: 'ready',
    today: STORY_TODAY,
    series: multiAdFixture.series,
    summary: summaryWithRates,
    jobTitle: sampleJobDetailStatsJobTitle,
    onPeriodChange: fn(),
    onRetry: fn(),
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof JobDetailStatsModalV3>

export default meta
type Story = StoryObj<typeof meta>

/** More advertisements on one job: "Název inzerátu" is the 2nd column, the job title is hidden. */
export const MultipleAdvertisements: Story = {
  args: {
    defaultOpen: true,
  },
}

/** One advertisement: no "Název inzerátu" column, job title stays above the table. */
export const SingleAdvertisement: Story = {
  args: {
    defaultOpen: true,
    summary: {
      ...multiAdFixture.summary,
      places: withJobDetailStatsResponseRates(
        buildMultiAdvertisementPlaceRows(STORY_TODAY).filter(
          (place) => place.advertisementId === 'ad-1',
        ),
      ),
    },
  },
}

/** Rows without advertisement info (V1 data) fall back to the V1-like table. */
export const LegacyRowsWithoutAdvertisement: Story = {
  args: {
    defaultOpen: true,
    series: legacyFixture.series,
    summary: {
      ...legacyFixture.summary,
      places: withJobDetailStatsResponseRates(legacyFixture.summary.places),
    },
  },
}

export const Loading: Story = {
  args: {
    defaultOpen: true,
    status: 'loading',
    series: undefined,
    summary: undefined,
  },
}

export const WithTrigger: Story = {
  args: {
    trigger: <Button>Statistiky inzerátů</Button>,
  },
}
