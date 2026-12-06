import { ArrowLeft, ArrowRight } from 'lucide-react'
import { targetStyles } from '../data/preStudy'
import { isFinalQuestionnaireComplete, type FinalQuestionnaireAnswers } from '../data/finalQuestionnaire'

interface FinalQuestionnaireProps {
  answers: FinalQuestionnaireAnswers
  onChange: (answers: FinalQuestionnaireAnswers) => void
  onBack: () => void
  onSubmit: () => void
}

export function FinalQuestionnaire({ answers, onChange, onBack, onSubmit }: FinalQuestionnaireProps) {
  const complete = isFinalQuestionnaireComplete(answers)
  const setSuitability = (value: number) => onChange({ ...answers, overallSuitability: value })

  return (
    <div className="content-page pre-study-page final-questionnaire-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> FINAL QUESTIONS</div>
      <h1>One last<br /><span>listening check-in.</span></h1>
      <p className="page-lead">A few final thoughts about the tracks you heard.</p>

      <div className="prestudy-form final-questionnaire-form">
        <fieldset className="prestudy-question final-suitability-question">
          <legend><span className="prestudy-number">01</span>Overall, how suitable would this system be for assisting a game composer or sound designer?<span className="prestudy-required">REQUIRED</span></legend>
          <div className="final-slider-row">
            <input id="overall-suitability" type="range" min="0" max="100" step="1" value={answers.overallSuitability ?? 0} aria-valuetext={answers.overallSuitability === null ? 'Not answered' : `${answers.overallSuitability} out of 100`} onChange={(event) => setSuitability(Number(event.currentTarget.value))} onPointerUp={(event) => { if (answers.overallSuitability === null) setSuitability(Number(event.currentTarget.value)) }} onKeyUp={(event) => { if (answers.overallSuitability === null) setSuitability(Number(event.currentTarget.value)) }} />
            <output className="final-slider-value" htmlFor="overall-suitability">{answers.overallSuitability ?? '—'}</output>
          </div>
          <div className="metric-anchors"><span>0 = Not suitable at all</span><span>100 = Extremely suitable</span></div>
        </fieldset>

        {([
          { field: 'easiestStyleToRecognize', number: '02', question: 'Which target style was easiest to recognize?' },
          { field: 'mostConvincingStyle', number: '03', question: 'Which target style was most convincing?' },
        ] as const).map(({ field, number, question }) => (
          <fieldset className="prestudy-question final-style-question" key={field}>
            <legend><span className="prestudy-number">{number}</span>{question}<span className="prestudy-required">REQUIRED</span></legend>
            <div className="prestudy-options final-style-options">
              {targetStyles.map((style) => (
                <label className={`prestudy-choice ${answers[field] === style ? 'selected' : ''}`} key={style}>
                  <input type="radio" name={field} value={style} checked={answers[field] === style} onChange={() => onChange({ ...answers, [field]: style })} />
                  <span className="radio-indicator" />{style}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="prestudy-question final-comment-question">
          <label htmlFor="strengths-weaknesses"><span className="prestudy-number">04</span>What was the most noticeable strength or weakness of the generated tracks?<span className="prestudy-required">OPTIONAL</span></label>
          <textarea id="strengths-weaknesses" rows={4} placeholder="Share any final thoughts..." value={answers.strengthsOrWeaknesses} onChange={(event) => onChange({ ...answers, strengthsOrWeaknesses: event.currentTarget.value })} />
        </div>
      </div>

      {!complete && <p className="prestudy-completion-hint">Answer Questions 1, 2, and 3 to submit the survey.</p>}
      <div className="page-actions"><button className="button button-ghost" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button-primary" type="button" disabled={!complete} onClick={() => { if (complete) onSubmit() }}>Submit Survey <ArrowRight size={17} /></button></div>
    </div>
  )
}
