// One bar per day number. Days without data stay empty, so gaps are visible.
function DayBars({ title, items, max, dayLabel, describe, minDays, color }) {
  const byDay = new Map(items.map((item) => [item.day, item]))
  const count = Math.max(minDays, ...items.map((item) => item.day))
  const labelEvery = count <= 10 ? 1 : 7

  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <div className="flex h-40 items-end gap-[2px] border-b border-slate-300" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => {
          const item = byDay.get(index + 1)
          return (
            <div key={index} className="group relative flex h-full flex-1 items-end justify-center">
              {item ? (
                <>
                  <div className="w-full max-w-6 rounded-t" style={{ height: `${(item.average / max) * 100}%`, background: color }} />
                  <span className="pointer-events-none absolute bottom-full z-10 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">
                    {describe(item)}
                  </span>
                </>
              ) : null}
            </div>
          )
        })}
      </div>
      <div className="mt-1 flex gap-[2px] text-xs text-slate-500" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="w-0 flex-1 text-center">{index === 0 || (index + 1) % labelEvery === 0 ? index + 1 : ''}</span>
        ))}
      </div>
      <p className="mt-1 text-center text-xs text-slate-500">{dayLabel}</p>
      <details className="mt-2 text-sm text-slate-600">
        <summary className="cursor-pointer font-medium text-rose-700">Show as a list</summary>
        <ul className="mt-2 space-y-1">{items.map((item) => <li key={item.day}>{describe(item)}</li>)}</ul>
      </details>
    </figure>
  )
}

export default DayBars
