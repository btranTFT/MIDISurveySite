import type { YesNoAnswer } from '../data/preStudy'

interface ScreeningQuestionProps {
  number: string
  question: string
  name: string
  value: YesNoAnswer
  onChange: (value: YesNoAnswer) => void
  reminder?: string
}

export function ScreeningQuestion({ number, question, name, value, onChange, reminder }: ScreeningQuestionProps) {
  return (
    <fieldset className="prestudy-question">
      <legend><span className="prestudy-number">{number}</span>{question}<span className="prestudy-required">REQUIRED</span></legend>
      <div className="prestudy-options">
        {(['Yes', 'No'] as const).map((answer) => (
          <label className={`prestudy-choice ${value === answer ? 'selected' : ''}`} key={answer}>
            <input type="radio" name={name} value={answer} checked={value === answer} onChange={() => onChange(answer)} />
            <span className="radio-indicator" />{answer}
          </label>
        ))}
      </div>
      {value === 'No' && reminder && <p className="prestudy-reminder" role="note">{reminder}</p>}
    </fieldset>
  )
}
