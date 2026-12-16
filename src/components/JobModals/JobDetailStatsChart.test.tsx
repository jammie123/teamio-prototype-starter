import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { JobDetailStatsChart } from './JobDetailStatsChart'
import { JOB_DETAIL_STATS_COPY } from './jobDetailStatsCopy'
import { buildDailySeries, sampleJobDetailStatsPublishedAt } from './jobDetailStatsFixtures'

const series = buildDailySeries(sampleJobDetailStatsPublishedAt, new Date(2026, 10, 4))

function mockSvgWidth(width: number) {
  const height = width < 520 ? 196 : 152
  vi.spyOn(SVGElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width,
    height,
    top: 0,
    left: 0,
    right: width,
    bottom: height,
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
  return {
    svg,
    axisGroup: svg.querySelector('text')?.parentElement as SVGGElement,
  }
}

describe('JobDetailStatsChart responsive layout and typography', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps axis labels at 12px and matches viewBox to wide container width', () => {
    mockSvgWidth(1600)
    const { svg, axisGroup } = renderChart()
    expect(svg).toHaveAttribute('viewBox', '0 0 1600 152')
    expect(axisGroup).toHaveAttribute('font-size', '12')
    expect(screen.getByTestId('job-detail-stats-chart-x-labels').querySelectorAll('text')).toHaveLength(5)
  })

  it('uses desktop height and 5 X-axis labels at 800px', () => {
    mockSvgWidth(800)
    const { svg, axisGroup } = renderChart()
    expect(svg).toHaveAttribute('viewBox', '0 0 800 152')
    expect(axisGroup).toHaveAttribute('font-size', '12')
    expect(screen.getByTestId('job-detail-stats-chart-x-labels').querySelectorAll('text')).toHaveLength(5)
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

  it('uses taller compact viewBox, 12px axis text, and 3 X-axis labels on mobile widths', () => {
    mockSvgWidth(340)
    const { svg, axisGroup } = renderChart()
    expect(svg).toHaveAttribute('viewBox', '0 0 340 196')
    expect(svg).toHaveAttribute('height', '196')
    expect(axisGroup).toHaveAttribute('font-size', '12')
    expect(screen.getByTestId('job-detail-stats-chart-x-labels').querySelectorAll('text')).toHaveLength(3)
  })

  it('opens tooltip on pointer down for touch devices', () => {
    mockSvgWidth(340)
    renderChart()
    const hitArea = screen.getByTestId('job-detail-stats-chart-hit-area')
    fireEvent(hitArea, new MouseEvent('pointerdown', { bubbles: true, clientX: 170 }))
    expect(screen.getByTestId('job-detail-stats-chart-tooltip')).toBeInTheDocument()
  })
})
