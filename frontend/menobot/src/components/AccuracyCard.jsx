import { Badge, Card, Why } from './ui'

function AccuracyCard({ accuracy }) {
  return (
    <Card eyebrow="Checks itself" title="How good are these predictions?" badge={accuracy.count ? <Badge tone="sky">{accuracy.count} checked</Badge> : null}>
      {accuracy.count ? (
        <>
          <p className="text-sm leading-6 text-slate-700">
            On your own past cycles, the prediction missed by <strong>{accuracy.averageErrorDays} days</strong> on average.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr><th className="py-1 font-medium">Cycle</th><th className="font-medium">Predicted</th><th className="font-medium">Real</th></tr>
              </thead>
              <tbody className="text-slate-800">
                {accuracy.tests.slice(-6).map((test, index) => (
                  <tr key={index} className="border-t border-slate-100">
                    <td className="py-1.5">{index + 1}</td><td>{test.predicted} days</td><td>{test.actual} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Why>
            {accuracy.reason} For comparison, a weighted average would miss by {accuracy.methods.weightedAverage} days and the
            median by {accuracy.methods.median} days.
          </Why>
        </>
      ) : (
        <p className="text-sm leading-6 text-slate-600">{accuracy.reason}</p>
      )}
    </Card>
  )
}

export default AccuracyCard
