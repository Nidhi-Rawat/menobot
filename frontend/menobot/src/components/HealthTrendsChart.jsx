import { formatShortDate } from '../utils/date'

const ENTRIES_SHOWN = 14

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
    <section className="rounded-xl border border-white/70 bg-white/90 p-4 shadow-md shadow-rose-100/30 transition hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">Trend view</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">Pain and mood trouble over time</h3>
        </div>
        <span className="rounded-lg border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700">
          Trends
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-sm text-slate-500">
          Add a few entries to see your pain and mood trends over time.
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-100 bg-[linear-gradient(180deg,#fffafc_0%,#f8fafc_100%)] p-4">
          <div className="mb-3 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Pain score
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
              Mood trouble
            </span>
          </div>

          <p className="mb-3 text-sm text-slate-600">Scale 0 to 10. Higher is worse for both lines. Last {chartData.length} entries. Pain score: {history[0].pain.note}.</p>
          <svg
            viewBox={`-24 -8 ${chartWidth + 48} ${chartHeight + 36}`}
            role="img"
            aria-label={chartData.map((entry) => `${entry.label}: pain ${entry.painScore}, mood trouble ${entry.mood}`).join('; ')}
            className="mx-auto h-auto w-full max-w-3xl"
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
                  stroke="#eadfe7"
                  strokeDasharray="4 6"
                />
              )
            })}

            {painPoints ? (
              <polyline
                fill="none"
                stroke="#d14d72"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={painPoints}
              />
            ) : null}

            {moodPoints ? (
              <polyline
                fill="none"
                stroke="#4f8dd8"
                strokeWidth="3"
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
                  <circle cx={x} cy={painY} r="4" fill="#d14d72" />
                  <circle cx={x} cy={moodY} r="4" fill="#4f8dd8" />
                  {index % labelEvery === 0 ? (
                    <text x={x} y={chartHeight + 22} textAnchor="middle" fontSize="14" fill="#475569">
                      {entry.label}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </section>
  )
}

export default HealthTrendsChart
