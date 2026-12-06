import { ArrowLeft, ArrowRight } from 'lucide-react'
import { confidenceOptions, finalEvaluationFactors, isFinalEvaluationComplete, type FinalEvaluationAnswers } from '../data/participant'
import { ChoiceQuestion } from './ChoiceQuestion'

interface FinalEvaluationProps {
  answers: FinalEvaluationAnswers
  submissionStatus: 'idle' | 'submitting' | 'failed'
  onChange: (answers: FinalEvaluationAnswers) => void
  onBack: () => void
  onSubmit: () => void
}

const evaluationSliders = [
  { key: 'overall_style_convincing', number: '01', question: 'Overall, how convincing was the target-console style?', low: 'Not convincing at all', middle: 'Moderately convincing', high: 'Extremely convincing' },
  { key: 'musical_identity_preservation', number: '02', question: 'Overall, how well did the versions preserve the original musical identity?', low: 'Not preserved', middle: 'Partially preserved', high: 'Nearly perfectly preserved' },
  { key: 'system_usefulness', number: '03', question: 'How useful could this system be for a game composer or sound designer?', low: 'Not useful at all', middle: 'Moderately useful', high: 'Extremely useful' },
] as const

export function FinalEvaluation({ answers, submissionStatus, onChange, onBack, onSubmit }: FinalEvaluationProps) {
  const complete = isFinalEvaluationComplete(answers)

  const setSlider = (key: typeof evaluationSliders[number]['key'], value: number) => onChange({ ...answers, [key]: value })

  return (
    <div className="content-page pre-study-page final-questionnaire-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> FINAL EVALUATION</div>
      <h1>One last<br /><span>listening check-in.</span></h1>
      <p className="page-lead">Share your overall impression of the listening study.</p>
      <div className="prestudy-form final-questionnaire-form">
        {evaluationSliders.map(({ key, number, question, low, middle, high }) => {
          const value = answers[key]
          const inputId = `final-evaluation-${key}`
          return <fieldset className="prestudy-question final-suitability-question" key={key}>
            <legend><span className="prestudy-number">{number}</span>{question}<span className="prestudy-required">REQUIRED</span></legend>
            <div className="final-slider-row">
              <input id={inputId} type="range" min="0" max="100" step="1" value={value ?? 0} aria-valuetext={value === null ? 'Not answered' : `${value} out of 100`} onChange={(event) => setSlider(key, Number(event.currentTarget.value))} onPointerUp={(event) => { if (value === null) setSlider(key, Number(event.currentTarget.value)) }} onKeyUp={(event) => { if (value === null) setSlider(key, Number(event.currentTarget.value)) }} />
              <output className="final-slider-value" htmlFor={inputId}>{value ?? '—'}</output>
            </div>
            <div className="metric-anchors"><span>0 = {low}</span><span>50 = {middle}</span><span>100 = {high}</span></div>
          </fieldset>
        })}
        <ChoiceQuestion number="04" question="Which factor most influenced your choices?" name="most_influential_factor" options={finalEvaluationFactors} value={answers.most_influential_factor} onChange={(value) => onChange({ ...answers, most_influential_factor: value })} />
        <ChoiceQuestion number="05" question="How confident are you in the ratings you provided?" name="rating_confidence" options={confidenceOptions} value={answers.rating_confidence} onChange={(value) => onChange({ ...answers, rating_confidence: value })} />
        <div className="prestudy-question final-comment-question">
          <label htmlFor="strongest-aspect"><span className="prestudy-number">06</span>What was the strongest aspect of the listening experience?<span className="prestudy-required">OPTIONAL</span></label>
          <textarea id="strongest-aspect" rows={3} value={answers.strongest_aspect} onChange={(event) => onChange({ ...answers, strongest_aspect: event.currentTarget.value })} />
        </div>
        <div className="prestudy-question final-comment-question">
          <label htmlFor="suggested-improvement"><span className="prestudy-number">07</span>What should be improved?<span className="prestudy-required">OPTIONAL</span></label>
          <textarea id="suggested-improvement" rows={3} value={answers.suggested_improvement} onChange={(event) => onChange({ ...answers, suggested_improvement: event.currentTarget.value })} />
        </div>
      </div>
      {!complete && <p className="prestudy-completion-hint">Answer Questions 1–5 to submit the study.</p>}
      {submissionStatus === 'failed' && <p className="submission-error" role="alert">We couldn&apos;t save your responses. Your completed answers are still saved on this device. Check your connection and try again.</p>}
      <div className="page-actions"><button className="button button-ghost" type="button" disabled={submissionStatus === 'submitting'} onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button-primary" type="button" disabled={!complete || submissionStatus === 'submitting'} onClick={() => { if (complete && submissionStatus !== 'submitting') onSubmit() }}>{submissionStatus === 'submitting' ? 'Saving responses…' : submissionStatus === 'failed' ? 'Retry submission' : 'Submit Survey'} {submissionStatus !== 'submitting' && <ArrowRight size={17} />}</button></div>
    </div>
  )
}
