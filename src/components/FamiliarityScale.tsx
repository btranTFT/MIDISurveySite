interface FamiliarityScaleProps {
  style: string
  value?: number
  onChange: (value: number) => void
}

export function FamiliarityScale({ style, value, onChange }: FamiliarityScaleProps) {
  return (
    <fieldset className="familiarity-question">
      <legend>{style}</legend>
      <div className="familiarity-options" aria-label={`${style} familiarity`}>
        {[1, 2, 3, 4, 5].map((score) => (
          <label className={`rating-option ${value === score ? 'selected' : ''}`} key={score}>
            <input type="radio" name={`familiarity-${style}`} value={score} checked={value === score} onChange={() => onChange(score)} />
            {score}
          </label>
        ))}
      </div>
      <div className="familiarity-ends"><span>1 = Not familiar</span><span>5 = Extremely familiar</span></div>
    </fieldset>
  )
}
