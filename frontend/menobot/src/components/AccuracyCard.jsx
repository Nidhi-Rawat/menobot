import { Badge, Card, Why } from './ui'

function AccuracyCard({ accuracy }) {
  return (
    <Card eyebrow="Checks itself" title="How good are these predictions?" badge={accuracy.count ? <Badge tone="plain">{accuracy.count} checked</Badge> : null}>
      {accuracy.count ? (
        <>
          <p className="text-fg">
            On your own past cycles, the prediction missed by <strong>{accuracy.averageErrorDays} days</strong> on average.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr><th className="py-1 font-medium">Cycle</th><th className="font-medium">Predicted</th><th className="font-medium">Real</th></tr>
              </thead>
              <tbody className="text-fg">
                {accuracy.tests.slice(-6).map((test) => (
                  <tr key={test.cycle} className="border-t border-line">
                    <td className="py-1.5">{test.cycle}</td><td>{test.predicted} days</td><td>{test.actual} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Why>
            {accuracy.reason}
          </Why>
        </>
      ) : (
        <p className="text-muted">{accuracy.reason}</p>
      )}
    </Card>
  )
}

export default AccuracyCard
