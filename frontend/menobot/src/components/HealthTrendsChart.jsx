import { formatShortDate } from '../utils/date'
import { Card } from './ui'

const ENTRIES_SHOWN = 14
const PAIN_COLOR = '#0f7a5c'
const MOOD_COLOR = '#b07a1e'

function buildLinePoints(values, width, height, maxValue) {
  if (!values.length) return ''

  return values
    .map((value, index) => {
      const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width
      const y = height - (value / maxValue) * height
      return `${x},${y}`
    })
    .join(' ')
}

function HealthTrendsChart({ history = [] }) {
  const chartData = history.slice(-ENTRIES_SHOWN).map((entry) => ({
    label: formatShortDate(entry.logDate),
    painScore: entry.pain.score,
    mood: entry.mood * 2, // 1-5 shown on the same 0-10 scale as pain
  }))
  const labelEvery = Math.ceil(chartData.length / 4)

  const chartWidth = 420
  const chartHeight = 170
  const maxValue = 10
  const painPoints = buildLinePoints(
    chartData.map((entry) => entry.painScore),
    chartWidth,
    chartHeight,
    maxValue,
  )
  const moodPoints = buildLinePoints(
    chartData.map((entry) => entry.mood),
    chartWidth,
    chartHeight,
    maxValue,
  )

  return (
    <Card title="Pain and mood trouble over time">
      <p className="mb-4 max-w-[62ch]">Scale 0 to 10. Higher is worse for both lines. Last {chartData.length} entries. Pain score: {history[0].pain.note}.</p>
      <div className="mb-3 flex flex-wrap gap-x-5 text-sm">
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3" style={{ background: PAIN_COLOR }} />Pain score</span>
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3" style={{ background: MOOD_COLOR }} />Mood trouble</span>
      </div>
          <svg
            viewBox={`-24 -8 ${chartWidth + 48} ${chartHeight + 36}`}
            role="img"
            aria-label={chartData.map((entry) => `${entry.label}: pain ${entry.painScore}, mood trouble ${entry.mood}`).join('; ')}
            className="h-auto w-full max-w-3xl"
          >
            {[0, 1, 2, 3, 4].map((step) => {
              const y = (chartHeight / 4) * step
              return (
                <line
                  key={step}
                  x1="0"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="#cdd1c8"
                />
              )
            })}

            {[10, 5, 0].map((value) => (
              <text key={value} x="-8" y={chartHeight - (value / maxValue) * chartHeight + 5} textAnchor="end" fontSize="14" fill="#57635d">{value}</text>
            ))}

            {painPoints ? (
              <polyline
                fill="none"
                stroke={PAIN_COLOR}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={painPoints}
              />
            ) : null}

            {moodPoints ? (
              <polyline
                fill="none"
                stroke={MOOD_COLOR}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={moodPoints}
              />
            ) : null}

            {chartData.map((entry, index) => {
              const x = chartData.length === 1 ? chartWidth / 2 : (index / (chartData.length - 1)) * chartWidth
              const painY = chartHeight - (entry.painScore / maxValue) * chartHeight
              const moodY = chartHeight - (entry.mood / maxValue) * chartHeight

              return (
                <g key={`${entry.label}-${index}`}>
                  <circle cx={x} cy={painY} r="4" fill={PAIN_COLOR}><title>{`${entry.label}: pain ${entry.painScore} of 10`}</title></circle>
                  <circle cx={x} cy={moodY} r="4" fill={MOOD_COLOR}><title>{`${entry.label}: mood trouble ${entry.mood} of 10`}</title></circle>
                  {index % labelEvery === 0 ? (
                    <text x={x} y={chartHeight + 22} textAnchor="middle" fontSize="14" fill="#57635d">
                      {entry.label}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>
    </Card>
  )
}

export default HealthTrendsChart
