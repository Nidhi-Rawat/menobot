import { Notice } from './ui'

function PeriodAdvice({ advice }) {
  return advice.map((item) => <Notice key={item.key} tone="caution">{item.text}</Notice>)
}

export default PeriodAdvice
