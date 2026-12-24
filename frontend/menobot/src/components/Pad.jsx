import { formatDayMonth, formatWeekday, getToday } from '../utils/date'

export function Rail() {
  return (
    <div className="relative z-[2] h-[26px] bg-rail" aria-hidden="true">
      <span className="absolute top-2 left-[22%] h-2.5 w-2.5 rounded-full bg-pin" />
      <span className="absolute top-2 right-[22%] h-2.5 w-2.5 rounded-full bg-pin" />
    </div>
  )
}

// The pages still under this one. `marks` has one true or false per page, and true is drawn in orange.
export function Edges({ marks }) {
  const height = Math.max(3, Math.min(7, 200 / marks.length))
  return (
    <div aria-hidden="true">
      {marks.map((isMarked, index) => (
        <div
          key={index}
          className={`mx-auto border-t ${isMarked ? 'border-[#8f3a1a] bg-brick' : 'border-[#a9b1a9] bg-edge'}`}
          style={{ height, width: `${Math.max(76, 100 - (index + 1) * 0.7)}%` }}
        />
      ))}
    </div>
  )
}

export function TodayRow() {
  const today = getToday()
  return <><span>{formatWeekday(today)}</span><span>{formatDayMonth(today)}</span></>
}

// The tear-off calendar: torn stubs of past pages, the page itself, and the pages left below.
function Pad({ stubs = [], edges = [false, false, false], top = <TodayRow />, className = '', children }) {
  return (
    <div className={className}>
      <Rail />
      <div className="relative z-[2] flex h-[13px]" aria-hidden="true">
        {stubs.map((color, index) => <span key={index} className="torn flex-1" style={{ background: color }} />)}
      </div>
      <div className="on-paper relative z-[1] -mt-[13px] bg-paper px-5 pt-9 pb-6 sm:px-8">
        <div className="flex justify-between gap-3 border-b border-fg pb-2.5">{top}</div>
        {children}
      </div>
      <Edges marks={edges} />
    </div>
  )
}

export default Pad
