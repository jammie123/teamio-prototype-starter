import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button'
import { JobDetailStatsModalV2 } from './JobDetailStatsModalV2'
import {
  buildMultiAdvertisementPlaceRows,
  jobDetailStatsFixtureForPeriod,
  multiAdvertisementFixtureForPeriod,
  sampleJobDetailStatsJobTitle,
  sampleJobDetailStatsPublishedAt,
} from './jobDetailStatsFixtures'

const STORY_TODAY = new Date(2026, 10, 4)

const multiAdFixture = multiAdvertisementFixtureForPeriod(
  'sincePublication',
  sampleJobDetailStatsPublishedAt,
  STORY_TODAY,
)

const meta = {
  id: 'jobs-jobmodals-detail-stats-v2',
  title: 'Jobs/JobModals/DetailStatsV2',
  component: JobDetailStatsModalV2,
  args: {
    jobId: 'job-pm-001',
    status: 'ready',
    today: STORY_TODAY,
    series: multiAdFixture.series,
    summary: multiAdFixture.summary,
    jobTitle: sampleJobDetailStatsJobTitle,
    onPeriodChange: fn(),
    onRetry: fn(),
    onRepublish: fn(),
    onHighlight: fn(),
    onExtend: fn(),
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof JobDetailStatsModalV2>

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
      places: buildMultiAdvertisementPlaceRows(STORY_TODAY).filter(
        (place) => place.advertisementId === 'ad-1',
      ),
    },
  },
}

/** Without row-action handlers the "Akce" column is not rendered. */
export const WithoutActions: Story = {
  args: {
    defaultOpen: true,
    onRepublish: undefined,
    onHighlight: undefined,
    onExtend: undefined,
  },
}

/** Rows without advertisement info (V1 data) fall back to the V1-like table. */
export const LegacyRowsWithoutAdvertisement: Story = {
  args: {
    defaultOpen: true,
    ...jobDetailStatsFixtureForPeriod('sincePublication', sampleJobDetailStatsPublishedAt, STORY_TODAY),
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
