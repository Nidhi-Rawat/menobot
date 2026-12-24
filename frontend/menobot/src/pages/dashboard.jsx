import CyclePad from '../components/CyclePad'
import EmptyStateCard from '../components/EmptyStateCard'
import Pad from '../components/Pad'
import PeriodAdvice from '../components/PeriodAdvice'
import { Button, ButtonLink, Notice, TextLink, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations } from '../services/api'
import { formatDate, formatDayMonth, formatLongDay } from '../utils/date'

const SECTION = 'mt-9 border-t border-line pt-8'
const ITEM_TITLE = 'font-serif text-[1.4rem] leading-snug'

// Loading, error and first-use messages, written on a calendar page.
function BlankPage({ children }) {
  return (
    <div className="mx-auto max-w-[460px]">
      <h1 className="sr-only">Today</h1>
      <Pad><div className="py-8">{children}</div></Pad>
    </div>
  )
}

function NextPeriod({ phase, prediction }) {
  return (
    <section>
      <h2 className="text-muted">{phase.isLate ? 'Your period was expected on' : 'Next period (estimate)'}</h2>
      <p className="mt-1.5 mb-2.5 font-serif text-[2.2rem] leading-[1.18] font-light sm:text-[2.6rem]">{formatLongDay(prediction.date)}</p>
      <p>Likely between {formatDayMonth(prediction.earliest)} and {formatDayMonth(prediction.latest)}.</p>
      {prediction.roughNote ? <p className="mt-2 text-sm text-muted">{prediction.roughNote}</p> : null}
      <Why label="Why this date?">{prediction.reason}</Why>
      {phase.isLate ? (
        <div className="mt-5">
          <p>Did your period start? Log it to update your calendar.</p>
          <ButtonLink to="/periods" className="mt-3">Log a period</ButtonLink>
        </div>
      ) : null}
    </section>
  )
}

function LogItem({ loggedToday, phase }) {
  const isDone = loggedToday.flow && loggedToday.pain
  return (
    <li>
      <h3 className={ITEM_TITLE}>{isDone ? 'Today is logged' : 'Log how you feel'}</h3>
      <p>
        {isDone ? 'You can change it any time today.' : loggedToday.flow ? 'Your flow is saved. Pain, mood and tiredness are not logged yet.' : 'Nothing is logged for today yet.'}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <ButtonLink to="/pain" variant={isDone || phase.isLate ? 'secondary' : 'primary'}>{isDone ? 'Change today' : 'Log today'}</ButtonLink>
        {phase.key === 'menstrual' ? <TextLink to="/periods">Log flow by day</TextLink> : null}
      </div>
    </li>
  )
}

function Dashboard() {
  const { data, error, isLoading, reload } = useLoad(getRecommendations)

  if (isLoading) return <BlankPage><p role="status" className="text-muted">Loading your calendar...</p></BlankPage>
  if (error) {
    return (
      <BlankPage>
        <div role="alert">
          <h2 className="font-serif text-[1.75rem] leading-snug font-light">Your calendar could not be opened</h2>
          <p className="mt-3 text-muted">{error}</p>
          <Button className="mt-6" onClick={reload}>Try again</Button>
        </div>
      </BlankPage>
    )
  }
  if (!data.prediction) return <BlankPage><EmptyStateCard /></BlankPage>

  const { phase, prediction, pain, meals, care, pcos } = data

  return (
    <div className="mx-auto grid max-w-[460px] items-start gap-10 md:max-w-[1044px] md:grid-cols-[minmax(320px,460px)_minmax(0,500px)] md:gap-10 xl:gap-[84px]">
      <h1 className="sr-only">Today</h1>
      <CyclePad pages={data.pages} today={data.today} phase={phase} prediction={prediction} />

      <div className="min-w-0">
        <NextPeriod phase={phase} prediction={prediction} />

        <div className="mt-6 grid gap-3 empty:hidden">
          <PeriodAdvice advice={data.periodAdvice} />
          {pcos.level === 'several' ? (
            <Notice tone="caution">
              PCOS awareness: {pcos.message} <strong>{pcos.disclaimer}</strong> <TextLink to="/pcos">See the signs</TextLink>
            </Notice>
          ) : null}
        </div>

        <section className={SECTION}>
          <h2 className="text-muted">What to do today</h2>
          <ul className="mt-3 grid gap-8">
            <LogItem loggedToday={data.loggedToday} phase={phase} />
            <li>
              <h3 className={ITEM_TITLE}>Eat for {meals.nutrient}</h3>
              <dl className="mt-1.5">
                {meals.meals.map(({ type, options }) => (
                  <div key={type} className="grid grid-cols-[100px_1fr]">
                    <dt className="text-muted capitalize">{type}</dt>
                    <dd>{options[0]?.name ?? 'No dish fits your food limits'}</dd>
                  </div>
                ))}
              </dl>
              <Why label="Why these dishes?">{meals.reason}</Why>
              <TextLink to="/meals" className="mt-2 inline-block">Ingredients and more dishes</TextLink>
            </li>
            {care ? (
              <li>
                <h3 className={ITEM_TITLE}>{care.type}</h3>
                <p>{care.advice}</p>
                <p className="mt-2 text-sm text-muted">
                  Your last pain score was {pain.score} out of 10 ({pain.category}), logged for {formatDate(pain.logDate)}. {pain.note}.
                </p>
                {pain.doctorAdvice ? <div className="mt-3"><Notice tone="caution">{pain.doctorAdvice}</Notice></div> : null}
                <Why>{care.reason}</Why>
                <TextLink to="/care" className="mt-2 inline-block">See yoga videos</TextLink>
              </li>
            ) : null}
          </ul>
        </section>

        <section className={`${SECTION} text-sm text-muted`}>
          {!phase.isLate && phase.ovulationDate ? (
            <p>
              Ovulation is estimated around {formatDayMonth(phase.ovulationDate)}, with fertile days from {formatDayMonth(phase.fertileStart)} to{' '}
              {formatDayMonth(phase.fertileEnd)}. <strong className="text-fg">Do not use this as contraception.</strong>
            </p>
          ) : null}
          <Why label="Why this day and phase?">{phase.reason}</Why>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
