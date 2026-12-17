import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { JobPublicationCard, type JobPublicationCardService } from './JobPublicationCard'

const SAMPLE_SERVICES: JobPublicationCardService[] = [
  {
    id: 'topovani',
    label: 'Topování',
    costLabel: '2 kredity',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 3h14" />
        <path d="m18 13-6-6-6 6" />
        <path d="M12 7v14" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Zvýraznění na Facebooku',
    costLabel: '990 Kč',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 11 18-5v12L3 14v-3z" />
        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      </svg>
    ),
  },
]

const meta = {
  id: 'jobs-jobpublicationcard',
  title: 'Jobs/JobPublicationCard',
  component: JobPublicationCard,
  args: {
    name: 'Prace.cz',
    showCheckbox: true,
    checked: true,
    onCheckedChange: fn(),
    logo: 'prace',
    status: 'running',
    advertisedDate: '12. 7. 2026 – 6. 1. 2027',
    newAdvertisedDate: '6. 1. – 4. 2. 2027',
    newPeriodBadge: '+30 dní',
    credits: 8,
    money: '+ 990 Kč',
    additionalServices: SAMPLE_SERVICES,
    showDetailsToggle: true,
  },
  argTypes: {
    status: {
      control: 'select',
      options: [undefined, 'running', 'endingSoon', 'ended', 'paused'],
    },
    logo: {
      control: 'select',
      options: [undefined, 'prace', 'jobs', 'atmoskop', 'kariera', 'facebook', 'linkedin'],
    },
  },
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof JobPublicationCard>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: (args) => {
    const [checked, setChecked] = useState(Boolean(args.checked))
    return (
      <div className="tm-max-w-[856px]">
        <JobPublicationCard
          {...args}
          checked={checked}
          onCheckedChange={(next) => {
            setChecked(next)
            args.onCheckedChange?.(next)
          }}
        />
      </div>
    )
  },
}

export const AllStates: Story = {
  render: () => (
    <div className="tm-flex tm-max-w-[856px] tm-flex-col tm-gap-5">
      <div className="tm-flex tm-flex-col tm-gap-1.5">
        <span className="tm-text-xs tm-font-semibold tm-uppercase tm-tracking-wider tm-text-secondary-default">
          Běží
        </span>
        <JobPublicationCard
          name="Prace.cz"
          checked
          onCheckedChange={fn()}
          logo="prace"
          status="running"
          statusLabel="běží"
          advertisedDate="12. 7. 2026 – 6. 1. 2027"
          newAdvertisedDate="6. 1. – 4. 2. 2027"
          newPeriodBadge="+30 dní"
          credits={8}
          money="+ 990 Kč"
          additionalServices={SAMPLE_SERVICES}
          showDetailsToggle
        />
      </div>

      <div className="tm-flex tm-flex-col tm-gap-1.5">
        <span className="tm-text-xs tm-font-semibold tm-uppercase tm-tracking-wider tm-text-secondary-default">
          Brzy končí
        </span>
        <JobPublicationCard
          name="Prace.cz"
          checked
          onCheckedChange={fn()}
          logo="prace"
          status="endingSoon"
          statusLabel="končí za 4 dny"
          advertisedDate="12. 7. – 21. 12. 2026"
          newAdvertisedDate="21. 12. 2026 – 19. 1. 2027"
          newPeriodBadge="+30 dní"
          credits={8}
          money="+ 990 Kč"
          additionalServices={SAMPLE_SERVICES}
          showDetailsToggle
        />
      </div>

      <div className="tm-flex tm-flex-col tm-gap-1.5">
        <span className="tm-text-xs tm-font-semibold tm-uppercase tm-tracking-wider tm-text-secondary-default">
          Ukončeno
        </span>
        <JobPublicationCard
          name="Prace.cz"
          checked
          onCheckedChange={fn()}
          logo="prace"
          status="ended"
          statusLabel="ukončeno"
          advertisedDate="12. 7. – 14. 12. 2026"
          newAdvertisedDate="17. 12. 2026 – 15. 1. 2027"
          newPeriodBadge="+30 dní"
          credits={8}
          money="+ 990 Kč"
          additionalServices={SAMPLE_SERVICES}
          showDetailsToggle
        />
      </div>

      <div className="tm-flex tm-flex-col tm-gap-1.5">
        <span className="tm-text-xs tm-font-semibold tm-uppercase tm-tracking-wider tm-text-secondary-default">
          Pozastaveno
        </span>
        <JobPublicationCard
          name="Prace.cz"
          checked
          onCheckedChange={fn()}
          logo="prace"
          status="paused"
          statusLabel="pozastaveno"
          advertisedDate="12. 7. – 21. 12. 2026"
          newAdvertisedDate="21. 12. 2026 – 19. 1. 2027"
          newPeriodBadge="+30 dní"
          credits={8}
          money="+ 990 Kč"
          additionalServices={SAMPLE_SERVICES}
          showDetailsToggle
        />
      </div>
    </div>
  ),
}

export const Minimal: Story = {
  args: {
    name: 'Jobs.cz',
    showCheckbox: false,
    checked: false,
    onCheckedChange: undefined,
    logo: undefined,
    status: undefined,
    description: undefined,
    advertisedDate: undefined,
    newAdvertisedDate: undefined,
    newPeriodBadge: undefined,
    credits: undefined,
    money: undefined,
    additionalServices: undefined,
    showDetailsToggle: false,
  },
}

export const Unchecked: Story = {
  args: {
    checked: false,
  },
}

export const WithDescription: Story = {
  args: {
    description: 'Hlavní pracovní portál s největší návštěvností uchazečů v ČR.',
  },
}
