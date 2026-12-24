import { useState } from 'react'
import { formatDayMonth, formatWeekday } from '../utils/date'
import { PHASES } from '../utils/phases'
import Pad from './Pad'

const TURN = 'py-1.5 text-xs underline underline-offset-4 disabled:invisible'

function getCaption(page, today, nextDate) {
  if (page.date === today) return 'day of your cycle, today'
  if (page.date < today) return 'day of your cycle, already past'
  if (!page.cycleDay) return 'no day number until your next period is logged'
  return page.date >= nextDate ? 'day of a possible new cycle, estimate' : 'day of your cycle, estimate'
}

function describePagesLeft({ daysUntil, daysLate, earliest }, today) {
  if (daysLate > 0) return `Your period is ${daysLate} day${daysLate === 1 ? '' : 's'} later than expected. The first page starts again when you log it.`
  if (daysUntil === 0) return 'Your period is expected around today.'
  const left = `From today, about ${daysUntil} page${daysUntil === 1 ? ' is' : 's are'} left before your next period.`
  return earliest <= today ? `${left} It could also start any day now.` : `${left} The orange pages are when it may start.`
}

// Only draws the pages the backend calculated. The buttons turn one page at a time.
function CyclePad({ pages, today, phase, prediction }) {
  const todayIndex = pages.findIndex((page) => page.date === today)
  const [index, setIndex] = useState(todayIndex)
  const page = pages[index]
  const isRed = page.mayStart || page.phase === 'menstrual'
  const isLateToday = phase.isLate && page.date === today

  return (
    <section aria-label="Your cycle">
      <Pad
        stubs={pages.slice(0, index).map((item) => PHASES[item.phase]?.stub ?? '#e4e5dc')}
        edges={pages.slice(index + 1).map((item) => item.mayStart)}
        top={<><span>{formatWeekday(page.date)}</span><span>{formatDayMonth(page.date)}</span></>}
      >
        <div aria-live="polite" className="text-center lg:min-h-[390px]">
          <div key={page.date} className="page-turn">
            <p className={`mt-3 font-serif text-[176px] leading-[.95] font-light tracking-[-0.05em] lining-nums xl:text-[250px] ${isRed ? 'text-brick' : ''}`}>
              {page.cycleDay ?? '?'}
            </p>
            <p className="mt-1 text-sm text-muted">{getCaption(page, today, prediction.date)}</p>
            <p className="mt-3 font-serif text-[1.375rem] leading-snug">
              {isLateToday ? 'Period is late' : PHASES[page.phase]?.name ?? 'Waiting for your period'}
            </p>
            {page.mayStart ? <p className="mt-1 text-sm text-accent">{page.date === today ? 'Your period may start today' : 'Your period may start on this day'}</p> : null}
          </div>
        </div>
        <div className="mt-4 flex justify-between gap-2">
          <button type="button" className={TURN} disabled={index === 0} onClick={() => setIndex(index - 1)}>Day before</button>
          <button type="button" className={TURN} disabled={index === todayIndex} onClick={() => setIndex(todayIndex)}>Back to today</button>
          <button type="button" className={TURN} disabled={index === pages.length - 1} onClick={() => setIndex(index + 1)}>Day after</button>
        </div>
      </Pad>
      <p className="pt-3.5 text-sm text-muted">{describePagesLeft(prediction, today)}</p>
    </section>
  )
}

export default CyclePad
