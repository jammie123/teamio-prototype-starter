import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { formatCount } from '../JobShared/formatCount'
import { JobPortalLogo, jobPortalLogoTypeFromChannel } from '../JobPortalLogo'
import { JOB_DETAIL_STATS_COPY } from './jobDetailStatsCopy'
import { formatJobDetailStatsChartDate, type JobDetailStatsTimeSeriesPoint } from './jobDetailStatsPeriod'

/** Matches theme purple.500 and brand-blue.600 from src/styles/colors.js */
export const JOB_DETAIL_STATS_CHART_STROKE = {
  views: '#a866ff',
  reactions: '#0087d6',
} as const

const DEFAULT_CHART_WIDTH = 800
const DESKTOP_CHART_HEIGHT = 152
const COMPACT_CHART_HEIGHT = 196
const COMPACT_BREAKPOINT = 520
/** Axis label size on screen (`tm-text-xs`). */
const AXIS_FONT_PX = 12
/** Series line thickness on screen in px (non-scaling stroke, so it stays thin in wide charts). */
const CHART_LINE_PX = 2

interface PlotBounds {
  left: number
  right: number
  top: number
  bottom: number
}

export type JobDetailStatsSeriesKey = 'views' | 'reactions'

export interface JobDetailStatsHiddenSeries {
  views: boolean
  reactions: boolean
}

export interface JobDetailStatsChartProps {
  series: JobDetailStatsTimeSeriesPoint[]
  hiddenSeries: JobDetailStatsHiddenSeries
  onToggleSeries: (key: JobDetailStatsSeriesKey) => void
  /** Render the legend above the chart. Set to `false` when placing `JobDetailStatsLegend` elsewhere. */
  showLegend?: boolean
  ariaLabel?: string
  className?: string
}

export interface JobDetailStatsLegendProps {
  hiddenSeries: JobDetailStatsHiddenSeries
  onToggleSeries: (key: JobDetailStatsSeriesKey) => void
  className?: string
}

export function JobDetailStatsLegend({
  hiddenSeries,
  onToggleSeries,
  className,
}: JobDetailStatsLegendProps) {
  const legendId = useId()

  return (
    <div
      id={legendId}
      className={cn(
        'tm-flex tm-flex-wrap tm-items-center tm-gap-x-6 tm-gap-y-2',
        className,
      )}
      role="group"
      aria-label="Legenda grafu"
    >
      <LegendToggle
        seriesKey="views"
        label={JOB_DETAIL_STATS_COPY.legend.views}
        color={JOB_DETAIL_STATS_CHART_STROKE.views}
        dashed={false}
        hidden={hiddenSeries.views}
        onToggle={() => onToggleSeries('views')}
      />
      <LegendToggle
        seriesKey="reactions"
        label={JOB_DETAIL_STATS_COPY.legend.reactions}
        color={JOB_DETAIL_STATS_CHART_STROKE.reactions}
        dashed
        hidden={hiddenSeries.reactions}
        onToggle={() => onToggleSeries('reactions')}
      />
    </div>
  )
}

function niceCeil(value: number): number {
  if (value <= 0) {
    return 1
  }
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const normalized = value / magnitude
  let nice: number
  if (normalized <= 1) {
    nice = 1
  } else if (normalized <= 2) {
    nice = 2
  } else if (normalized <= 5) {
    nice = 5
  } else {
    nice = 10
  }
  return nice * magnitude
}

function buildTicks(maxValue: number): number[] {
  const top = niceCeil(maxValue)
  const step = top / 4
  return [top, step * 3, step * 2, step, 0]
}

function yForValue(value: number, max: number, bottom: number, top: number): number {
  if (max <= 0) {
    return bottom
  }
  const ratio = value / max
  return bottom - ratio * (bottom - top)
}

function indexToPlotX(index: number, seriesLength: number, plot: PlotBounds): number {
  const width = plot.right - plot.left
  const lastIndex = Math.max(seriesLength - 1, 1)
  return plot.left + (index / lastIndex) * width
}

function pointsToPolyline(
  series: JobDetailStatsTimeSeriesPoint[],
  valueKey: 'views' | 'reactions',
  max: number,
  plot: PlotBounds,
): string {
  if (series.length === 0) {
    return ''
  }
  const width = plot.right - plot.left
  const lastIndex = Math.max(series.length - 1, 1)
  return series
    .map((point, index) => {
      const x = plot.left + (index / lastIndex) * width
      const y = yForValue(point[valueKey], max, plot.bottom, plot.top)
      return `${x},${y}`
    })
    .join(' ')
}

interface TooltipState {
  index: number
  anchorLeft: number
  anchorTop: number
}

function ChartLegendLine({
  color,
  dashed = false,
  width = 20,
}: {
  color: string
  dashed?: boolean
  width?: number
}) {
  return (
    <svg width={width} height={8} aria-hidden="true" className="tm-shrink-0">
      <line
        x1={0}
        y1={4}
        x2={width}
        y2={4}
        stroke={color}
        strokeWidth={CHART_LINE_PX}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 5' : undefined}
      />
    </svg>
  )
}

export function JobDetailStatsChart({
  series,
  hiddenSeries,
  onToggleSeries,
  showLegend = true,
  ariaLabel = JOB_DETAIL_STATS_COPY.chartAriaLabel,
  className,
}: JobDetailStatsChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [svgWidth, setSvgWidth] = useState(0)

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) {
      return undefined
    }

    const update = () => setSvgWidth(svg.getBoundingClientRect().width)
    update()

    if (typeof ResizeObserver === 'undefined') {
      return undefined
    }

    const observer = new ResizeObserver(update)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  const chartWidth = svgWidth > 0 ? Math.round(svgWidth) : DEFAULT_CHART_WIDTH
  const isCompact = chartWidth < COMPACT_BREAKPOINT
  const chartHeight = isCompact ? COMPACT_CHART_HEIGHT : DESKTOP_CHART_HEIGHT
  const plot = useMemo<PlotBounds>(() => {
    const left = isCompact ? 34 : 44
    const rightPadding = isCompact ? 34 : 56
    return {
      left,
      right: Math.max(left + 1, chartWidth - rightPadding),
      top: 8,
      bottom: chartHeight - 24,
    }
  }, [chartWidth, chartHeight, isCompact])

  const gridYs = useMemo(() => {
    const step = (plot.bottom - plot.top) / 4
    return [0, 1, 2, 3].map((index) => plot.top + step * index)
  }, [plot])

  const xLabelY = chartHeight - 8
  const axisFontSize = AXIS_FONT_PX
  const axisBaselineOffset = axisFontSize / 3

  const maxViews = useMemo(
    () => Math.max(0, ...series.map((point) => point.views)),
    [series],
  )
  const maxReactions = useMemo(
    () => Math.max(0, ...series.map((point) => point.reactions)),
    [series],
  )

  const viewTicks = useMemo(() => buildTicks(maxViews), [maxViews])
  const reactionTicks = useMemo(() => buildTicks(maxReactions), [maxReactions])
  const viewsMax = viewTicks[0]
  const reactionsMax = reactionTicks[0]

  const xLabelIndices = useMemo(() => {
    if (series.length <= 1) {
      return series.length === 1 ? [0] : []
    }
    const maxLabels = isCompact ? 3 : 5
    const count = Math.min(maxLabels, series.length)
    const indices: number[] = []
    for (let i = 0; i < count; i += 1) {
      indices.push(Math.round((i / (count - 1)) * (series.length - 1)))
    }
    return indices
  }, [series.length, isCompact])

  const resolveIndexFromEvent = useCallback(
    (event: MouseEvent<SVGRectElement> | PointerEvent<SVGRectElement>) => {
      const svg = event.currentTarget.ownerSVGElement
      if (!svg || series.length === 0) {
        return null
      }
      const rect = svg.getBoundingClientRect()
      if (rect.width <= 0) {
        return null
      }
      const relativeX = ((event.clientX - rect.left) / rect.width) * chartWidth
      const plotWidth = plot.right - plot.left
      const clamped = Math.min(Math.max(relativeX - plot.left, 0), plotWidth)
      const index =
        series.length === 1 ? 0 : Math.round((clamped / plotWidth) * (series.length - 1))
      const xView = indexToPlotX(index, series.length, plot)
      const rawAnchorLeft = rect.left + (xView / chartWidth) * rect.width
      const tooltipHalfWidth = 120
      const anchorLeft =
        typeof window !== 'undefined' && window.innerWidth > tooltipHalfWidth * 2
          ? Math.min(Math.max(rawAnchorLeft, tooltipHalfWidth), window.innerWidth - tooltipHalfWidth)
          : rawAnchorLeft
      return { index, anchorLeft, anchorTop: rect.top }
    },
    [series.length, chartWidth, plot],
  )

  const updateTooltipFromEvent = useCallback(
    (event: MouseEvent<SVGRectElement> | PointerEvent<SVGRectElement>) => {
      const next = resolveIndexFromEvent(event)
      if (next) {
        setTooltip(next)
      }
    },
    [resolveIndexFromEvent],
  )

  useEffect(() => {
    if (tooltip == null) {
      return undefined
    }
    const handleOutsidePointerDown = (event: globalThis.PointerEvent) => {
      if (svgRef.current && !svgRef.current.contains(event.target as Node)) {
        setTooltip(null)
      }
    }
    document.addEventListener('pointerdown', handleOutsidePointerDown)
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown)
  }, [tooltip])

  const activePoint = tooltip != null ? series[tooltip.index] : null
  const crosshairX = tooltip != null ? indexToPlotX(tooltip.index, series.length, plot) : null

  return (
    <div className={cn('tm-flex tm-flex-col tm-gap-2', className)}>
      {showLegend ? (
        <JobDetailStatsLegend hiddenSeries={hiddenSeries} onToggleSeries={onToggleSeries} />
      ) : null}

      <div className="tm-relative tm-w-full tm-overflow-visible">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          width="100%"
          height={chartHeight}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={ariaLabel}
          className="tm-block tm-max-w-full"
        >
          <g stroke="#E0E0E0" strokeWidth={1}>
            {gridYs.map((y) => (
              <line key={y} x1={plot.left} y1={y} x2={plot.right} y2={y} />
            ))}
          </g>
          <line
            x1={plot.left}
            y1={plot.bottom}
            x2={plot.right}
            y2={plot.bottom}
            stroke="#999999"
            strokeWidth={1}
          />

          <g fontFamily="inherit" fontSize={axisFontSize} fill="#666666" textAnchor="end">
            {viewTicks.map((tick) => (
              <text
                key={`views-${tick}`}
                x={plot.left - 8}
                y={yForValue(tick, viewsMax, plot.bottom, plot.top) + axisBaselineOffset}
              >
                {formatCount(Math.round(tick))}
              </text>
            ))}
          </g>
          <g fontFamily="inherit" fontSize={axisFontSize} fill="#666666" textAnchor="start">
            {reactionTicks.map((tick) => (
              <text
                key={`reactions-${tick}`}
                x={plot.right + 8}
                y={yForValue(tick, reactionsMax, plot.bottom, plot.top) + axisBaselineOffset}
              >
                {formatCount(Math.round(tick))}
              </text>
            ))}
          </g>

          <g
            fontFamily="inherit"
            fontSize={axisFontSize}
            fill="#666666"
            textAnchor="middle"
            data-testid="job-detail-stats-chart-x-labels"
          >
            {xLabelIndices.map((index) => {
              const x = indexToPlotX(index, series.length, plot)
              return (
                <text key={series[index]?.date ?? index} x={x} y={xLabelY}>
                  {formatJobDetailStatsChartDate(series[index].date)}
                </text>
              )
            })}
          </g>

          {!hiddenSeries.views ? (
            <polyline
              fill="none"
              stroke={JOB_DETAIL_STATS_CHART_STROKE.views}
              strokeWidth={CHART_LINE_PX}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={pointsToPolyline(series, 'views', viewsMax, plot)}
              data-testid="job-detail-stats-chart-views"
            />
          ) : null}

          {!hiddenSeries.reactions ? (
            <polyline
              fill="none"
              stroke={JOB_DETAIL_STATS_CHART_STROKE.reactions}
              strokeWidth={CHART_LINE_PX}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray="7 5"
              points={pointsToPolyline(series, 'reactions', reactionsMax, plot)}
              data-testid="job-detail-stats-chart-reactions"
            />
          ) : null}

          {crosshairX != null ? (
            <g pointerEvents="none" data-testid="job-detail-stats-chart-crosshair">
              <line
                x1={crosshairX}
                y1={plot.top}
                x2={crosshairX}
                y2={plot.bottom}
                stroke="#767676"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
              {!hiddenSeries.views && activePoint ? (
                <circle
                  cx={crosshairX}
                  cy={yForValue(activePoint.views, viewsMax, plot.bottom, plot.top)}
                  r={4.5}
                  fill={JOB_DETAIL_STATS_CHART_STROKE.views}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ) : null}
              {!hiddenSeries.reactions && activePoint ? (
                <circle
                  cx={crosshairX}
                  cy={yForValue(activePoint.reactions, reactionsMax, plot.bottom, plot.top)}
                  r={4.5}
                  fill={JOB_DETAIL_STATS_CHART_STROKE.reactions}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ) : null}
            </g>
          ) : null}

          {series.length > 0 ? (
            <rect
              x={plot.left}
              y={plot.top}
              width={plot.right - plot.left}
              height={plot.bottom - plot.top}
              fill="transparent"
              style={{ touchAction: 'pan-y' }}
              data-testid="job-detail-stats-chart-hit-area"
              onMouseMove={updateTooltipFromEvent}
              onMouseLeave={() => setTooltip(null)}
              onPointerDown={updateTooltipFromEvent}
              onPointerMove={updateTooltipFromEvent}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') {
                  setTooltip(null)
                }
              }}
            />
          ) : null}
        </svg>

        {tooltip != null && activePoint
          ? createPortal(
              <div
                role="tooltip"
                data-testid="job-detail-stats-chart-tooltip"
                className={cn(
                  'tm-pointer-events-none',
                  'tm-fixed',
                  'tm-z-[100]',
                  'tm-min-w-[14rem]',
                  'tm-max-w-sm',
                  'tm-rounded',
                  'tm-border',
                  'tm-border-secondary',
                  'tm-bg-basic',
                  'tm-px-3',
                  'tm-py-2',
                  'tm-text-sm',
                  'tm-shadow',
                  'tm-font-poppins',
                )}
                style={{
                  left: tooltip.anchorLeft,
                  top: tooltip.anchorTop - 8,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                <p className="tm-m-0 tm-mb-2 tm-border-b tm-border-secondary tm-pb-2 tm-text-center tm-font-semibold tm-text-primary-default">
                  {formatJobDetailStatsChartDate(activePoint.date)}
                </p>
                <ul className="tm-m-0 tm-flex tm-list-none tm-flex-col tm-gap-2 tm-p-0">
                  {(activePoint.byPlace ?? []).map((place) => (
                    <li
                      key={place.placeId}
                      className="tm-flex tm-items-center tm-gap-2 tm-text-secondary-default"
                    >
                      <JobPortalLogo
                        type={place.logoType ?? jobPortalLogoTypeFromChannel(place.placeName)}
                        title=""
                        className="tm-size-4"
                      />
                      <span className="tm-min-w-0 tm-flex-1 tm-truncate tm-font-medium tm-text-primary-default">
                        {place.placeName}
                      </span>
                      <span className="tm-flex tm-shrink-0 tm-items-center tm-gap-2 tm-tabular-nums">
                        <span
                          className="tm-inline-flex tm-items-center tm-gap-1"
                          title={JOB_DETAIL_STATS_COPY.legend.views}
                        >
                          <ChartLegendLine color={JOB_DETAIL_STATS_CHART_STROKE.views} width={16} />
                          {formatCount(place.views)}
                        </span>
                        <span
                          className="tm-inline-flex tm-items-center tm-gap-1"
                          title={JOB_DETAIL_STATS_COPY.legend.reactions}
                        >
                          <ChartLegendLine
                            color={JOB_DETAIL_STATS_CHART_STROKE.reactions}
                            dashed
                            width={16}
                          />
                          {formatCount(place.reactions)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>,
              document.body,
            )
          : null}
      </div>
    </div>
  )
}

JobDetailStatsChart.displayName = 'JobDetailStatsChart'

interface LegendToggleProps {
  seriesKey: JobDetailStatsSeriesKey
  label: string
  color: string
  dashed: boolean
  hidden: boolean
  onToggle: () => void
}

function LegendToggle({ seriesKey, label, color, dashed, hidden, onToggle }: LegendToggleProps) {
  return (
    <button
      type="button"
      data-testid={`job-detail-stats-legend-${seriesKey}`}
      aria-pressed={!hidden}
      onClick={onToggle}
      className={cn(
        'tm-inline-flex',
        'tm-items-center',
        'tm-gap-2',
        'tm-rounded',
        'tm-border-0',
        'tm-bg-transparent',
        'tm-p-1',
        'tm-text-sm',
        'tm-cursor-pointer',
        'focus:tm-outline-0',
        'focus-visible:tm-ring',
        hidden && 'tm-opacity-50',
      )}
    >
      <ChartLegendLine color={color} dashed={dashed} width={28} />
      <span className="tm-text-secondary-default">{label}</span>
    </button>
  )
}
