import { Notice } from './ui'

function PeriodAdvice({ advice }) {
  return advice.map((item) => <Notice key={item.key} tone="amber">{item.text}</Notice>)
}

export default PeriodAdvice
