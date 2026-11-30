import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { JobDetailStatsChart } from './JobDetailStatsChart'
import { JOB_DETAIL_STATS_COPY } from './jobDetailStatsCopy'
import { buildDailySeries, sampleJobDetailStatsPublishedAt } from './jobDetailStatsFixtures'

const series = buildDailySeries(sampleJobDetailStatsPublishedAt, new Date(2026, 10, 4))

function mockSvgWidth(width: number) {
  vi.spyOn(SVGElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width,
    height: (width / 800) * 152,
    top: 0,
    left: 0,
    right: width,
    bottom: (width / 800) * 152,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  })
}

function renderChart() {
  render(
    <JobDetailStatsChart
      series={series}
      hiddenSeries={{ views: false, reactions: false }}
      onToggleSeries={() => undefined}
    />,
  )
  const svg = screen.getByRole('img', { name: JOB_DETAIL_STATS_COPY.chartAriaLabel })
  return svg.querySelector('text')?.parentElement as SVGGElement
}

describe('JobDetailStatsChart axis typography', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps axis labels at 12px on screen when the chart is scaled up', () => {
    mockSvgWidth(1600) // 2x the 800 viewBox
    expect(renderChart()).toHaveAttribute('font-size', '6')
  })

  it('does not grow labels in a chart at or below the viewBox width', () => {
    mockSvgWidth(800)
    expect(renderChart()).toHaveAttribute('font-size', '12')
  })

  it('draws thin 2px series lines that do not scale with the chart', () => {
    mockSvgWidth(1600)
    renderChart()
    for (const id of ['views', 'reactions']) {
      const line = screen.getByTestId(`job-detail-stats-chart-${id}`)
      expect(line).toHaveAttribute('stroke-width', '2')
      expect(line).toHaveAttribute('vector-effect', 'non-scaling-stroke')
    }
  })

  it('still shrinks labels with the chart when the container is narrower', () => {
    mockSvgWidth(400)
    expect(renderChart()).toHaveAttribute('font-size', '12')
  })
})
