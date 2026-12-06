interface ChoiceQuestionProps {
  number: string
  question: string
  name: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}

export function ChoiceQuestion({ number, question, name, options, value, onChange }: ChoiceQuestionProps) {
  return (
    <fieldset className="prestudy-question">
      <legend><span className="prestudy-number">{number}</span>{question}<span className="prestudy-required">REQUIRED</span></legend>
      <div className="prestudy-options">
        {options.map((option) => (
          <label className={`prestudy-choice ${value === option ? 'selected' : ''}`} key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span className="radio-indicator" />{option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
