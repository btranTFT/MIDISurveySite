import { metricQuestions, type ComparisonVersionResponse, type MetricKey } from '../data/trackResponse'

interface VersionQuestionPanelProps {
  slot: 'A' | 'B'
  values: ComparisonVersionResponse
  onChange: (values: ComparisonVersionResponse) => void
}

export function VersionQuestionPanel({ slot, values, onChange }: VersionQuestionPanelProps) {
  const setValue = (key: MetricKey, value: number) => onChange({ ...values, [key]: value })

  return (
    <div className="version-questions-scroll" aria-label={`Version ${slot} questions`}>
      {metricQuestions.map(({ key, question, low, middle, high }) => {
        const value = values[key]
        const inputId = `version-${slot}-${key}`
        return (
          <div className="metric-question" key={key}>
            <label htmlFor={inputId}>{question}<span className="metric-required">REQUIRED</span></label>
            <div className="metric-slider-row">
              <input id={inputId} type="range" min="0" max="100" step="1" value={typeof value === 'number' ? value : 0} aria-valuetext={typeof value === 'number' ? `${value} out of 100` : 'Not answered'} onChange={(event) => setValue(key, Number(event.currentTarget.value))} onPointerUp={(event) => { if (value === '') setValue(key, Number(event.currentTarget.value)) }} onKeyUp={(event) => { if (value === '') setValue(key, Number(event.currentTarget.value)) }} />
              <output className="metric-value" htmlFor={inputId}>{typeof value === 'number' ? value : '—'}</output>
            </div>
            <div className="metric-anchors"><span>0 = {low}</span><span>50 = {middle}</span><span>100 = {high}</span></div>
          </div>
        )
      })}
    </div>
  )
}