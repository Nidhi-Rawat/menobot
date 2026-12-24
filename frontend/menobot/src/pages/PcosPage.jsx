import { useState } from 'react'
import { Button, Card, LoadState, Notice, Page, Why } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { getRecommendations, savePcosAnswers } from '../services/api'

const QUESTIONS = [
  { key: 'irregularCycles', text: 'Are your cycles often irregular?' },
  { key: 'missedPeriods', text: 'Do you often miss periods, or get them very late?' },
  { key: 'persistentAcne', text: 'Do you have acne that does not go away?' },
  { key: 'weightChanges', text: 'Has your weight changed without a clear reason?' },
  { key: 'excessFacialHair', text: 'Do you have extra hair on your face or body?' },
]

function PcosPage() {
  const { data, error: loadError, isLoading, reload } = useLoad(getRecommendations)
  const [answers, setAnswers] = useState({})
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const pcos = data?.pcos

  async function handleSubmit(event) {
    event.preventDefault()
    setIsBusy(true)
    setError('')
    try {
      await savePcosAnswers(answers)
      setAnswers({})
      reload()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <Page
      title="Know the signs"
      intro="PCOS is a common hormone condition, now also called PMOS. This page only notes signs that are worth telling a doctor about."
    >
      <Notice tone="caution"><strong>This is not a diagnosis. Please consult a doctor.</strong></Notice>

      <LoadState isLoading={isLoading} error={loadError} onRetry={reload} />

      {pcos ? (
        <Card title={`${pcos.count} of 5 signs noted`}>
          <p className="text-fg">{pcos.message}</p>
          <ul className="mt-3 divide-y divide-line">
            {pcos.indicators.map((item) => (
              <li key={item.key} className="flex gap-3 py-2.5 text-sm">
                <span className={`w-20 shrink-0  ${item.present ? 'text-accent' : 'text-muted'}`}>
                  {item.present ? 'Noted' : 'Not noted'}
                </span>
                <span className="text-fg">
                  {item.label}
                  <span className="block text-muted">{item.reason}</span>
                </span>
              </li>
            ))}
          </ul>
          <Why>{pcos.reason}</Why>
        </Card>
      ) : null}

      <Card title={pcos?.answered ? 'Update your answers' : 'Answer 5 questions'}>
        <form onSubmit={handleSubmit}>
          {QUESTIONS.map(({ key, text }) => (
            <fieldset key={key} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3">
              <legend className="float-left text-sm text-fg">{text}</legend>
              <span className="flex gap-4">
                {[['Yes', true], ['No', false]].map(([label, value]) => (
                  <label key={label} className="flex items-center gap-2 text-sm text-fg">
                    <input
                      type="radio" name={key} required checked={answers[key] === value} className="accent-brick-dark"
                      onChange={() => setAnswers((current) => ({ ...current, [key]: value }))}
                    />
                    {label}
                  </label>
                ))}
              </span>
            </fieldset>
          ))}
          <Button type="submit" className="mt-4" disabled={isBusy}>{isBusy ? 'Saving...' : 'Save answers'}</Button>
        </form>
        {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}
      </Card>
    </Page>
  )
}

export default PcosPage
