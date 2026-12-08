import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { JobCardV50 } from '../JobCardV50'
import { runningSame, recruitmentNote } from '../JobCardV50/fixtures'
import { JobPageHeaderV2 } from '../JobPageHeaderV2'
import { Tabs } from '../Tabs'
import { JobBulkActionV2, type JobBulkActionV2Props } from './JobBulkActionV2'

const demoJobs = [
  {
    id: 'job-1',
    title: 'Řidič/ka sk. C ČB PO–PÁ',
    owner: 'Petra Nováková',
    hiringManagers: ['Lukáš Procházka'],
  },
  {
    id: 'job-2',
    title: 'Skladník/ce Praha',
    owner: 'Martina Nováková',
    hiringManagers: ['Jana Svobodová'],
  },
  {
    id: 'job-3',
    title: 'Operátor výroby Brno',
    owner: 'Jan Fuxa',
    hiringManagers: ['Tomáš Král'],
  },
] as const

const meta = {
  title: 'Jobs/JobBulkAction/V2',
  component: JobBulkActionV2,
  args: {
    selectedCount: 0,
    totalCount: 3,
    onSelectAllChange: fn(),
    onArchive: fn(),
    onTransfer: fn(),
    onTurnOff: fn(),
    onTurnOn: fn(),
  },
} satisfies Meta<typeof JobBulkActionV2>

export default meta
type Story = StoryObj<typeof meta>

function Isolated(args: JobBulkActionV2Props) {
  return (
    <div className="tm-max-w-[1100px] tm-bg-cover-light tm-p-6">
      <JobBulkActionV2 {...args} />
    </div>
  )
}

export const Default: Story = {
  render: (args) => <Isolated {...args} />,
}

export const Active: Story = {
  args: { active: true, selectedCount: 2 },
  render: (args) => <Isolated {...args} />,
}

function InteractiveListing() {
  const [bulkActive, setBulkActive] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const jobIds = demoJobs.map((job) => job.id)
  const selectedCount = selectedIds.length

  function exitBulkMode() {
    setBulkActive(false)
    setSelectedIds([])
  }

  return (
    <Tabs defaultValue="open">
      <div className="tm-bg-cover-light">
        <JobPageHeaderV2 />
        <div className="tm-mx-auto tm-flex tm-w-full tm-max-w-[64rem] tm-flex-col tm-gap-4 tm-p-6">
          <JobBulkActionV2
            active={bulkActive}
            selectedCount={selectedCount}
            totalCount={jobIds.length}
            onTurnOn={() => setBulkActive(true)}
            onSelectAllChange={(checked) => {
              setSelectedIds(checked ? [...jobIds] : [])
            }}
            onArchive={exitBulkMode}
            onTransfer={exitBulkMode}
            onTurnOff={exitBulkMode}
          />
          {demoJobs.map((job) => (
            <JobCardV50
              key={job.id}
              title={job.title}
              owner={job.owner}
              hiringManagers={[...job.hiringManagers]}
              candidates={{ new: 5, unassessed: 14, inProgress: 6, opalcovani: 3, total: 52 }}
              advertisements={[runningSame]}
              note={recruitmentNote}
              isBulkAction={bulkActive}
              isSelected={selectedIds.includes(job.id)}
              onBulkSelectChange={(selected) => {
                setSelectedIds((current) =>
                  selected ? [...current, job.id] : current.filter((id) => id !== job.id),
                )
              }}
            />
          ))}
        </div>
      </div>
    </Tabs>
  )
}

export const Interactive: Story = {
  render: () => <InteractiveListing />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('button', { name: 'Hromadné akce' })).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Zapnout hromadné akce' }))
    await expect(canvas.getByTestId('job-bulk-action')).toBeInTheDocument()
    await expect(canvas.queryByTestId('job-bulk-action-v2-turn-on')).not.toBeInTheDocument()
    await expect(
      within(canvas.getByTestId('job-bulk-action')).getByRole('button', {
        name: 'Vypnout hromadné úpravy',
      }),
    ).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Archivovat' })).toBeDisabled()

    await userEvent.click(
      canvas.getByRole('checkbox', { name: 'Vybrat nábor Řidič/ka sk. C ČB PO–PÁ' }),
    )
    await expect(canvas.getByRole('button', { name: 'Archivovat' })).toBeEnabled()

    await userEvent.click(canvas.getByRole('button', { name: 'Vypnout hromadné úpravy' }))
    await expect(canvas.queryByTestId('job-bulk-action')).not.toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Zapnout hromadné akce' })).toBeInTheDocument()
    await expect(canvas.queryByTestId('job-card-bulk-select')).not.toBeInTheDocument()
  },
}
