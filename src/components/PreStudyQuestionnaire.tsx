import { ArrowLeft, ArrowRight } from 'lucide-react'
import { gameFrequencyOptions, isPreStudyComplete, targetStyles, type GameFrequency, type PreStudyAnswers, type YesNoAnswer } from '../data/preStudy'
import { FamiliarityScale } from './FamiliarityScale'
import { ScreeningQuestion } from './ScreeningQuestion'

interface PreStudyQuestionnaireProps {
  answers: PreStudyAnswers
  onChange: (answers: PreStudyAnswers) => void
  onBack: () => void
  onContinue: () => void
}

export function PreStudyQuestionnaire({ answers, onChange, onBack, onContinue }: PreStudyQuestionnaireProps) {
  const complete = isPreStudyComplete(answers)
  const eligibleByAge = answers.age18Plus === 'Yes'
  const canContinue = complete && eligibleByAge

  const setYesNo = (field: 'age18Plus' | 'normalHearing' | 'headphones' | 'quietEnvironment', value: YesNoAnswer) => {
    onChange({ ...answers, [field]: value })
  }

  const setStyleFamiliarity = (style: string, value: number) => {
    onChange({ ...answers, styleFamiliarity: { ...answers.styleFamiliarity, [style]: value } })
  }

  return (
    <div className="content-page pre-study-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> BEFORE THE LISTENING STUDY</div>
      <h1>A few quick<br /><span>questions first.</span></h1>
      <p className="page-lead">Your answers help us understand the listening setup and your music background.</p>

      <div className="prestudy-form">
        <ScreeningQuestion number="01" question="Are you at least 18 years old?" name="age18Plus" value={answers.age18Plus} onChange={(value) => setYesNo('age18Plus', value)} />
        <ScreeningQuestion number="02" question="Do you have normal or corrected-to-normal hearing?" name="normalHearing" value={answers.normalHearing} onChange={(value) => setYesNo('normalHearing', value)} reminder="Please consider whether you will be able to hear the listening samples clearly." />
        <ScreeningQuestion number="03" question="Will you use headphones or earphones?" name="headphones" value={answers.headphones} onChange={(value) => setYesNo('headphones', value)} reminder="Headphones or earphones are recommended for the listening portion." />
        <ScreeningQuestion number="04" question="Will you complete the study in a quiet environment?" name="quietEnvironment" value={answers.quietEnvironment} onChange={(value) => setYesNo('quietEnvironment', value)} reminder="A quieter setting can make it easier to focus on each sample." />

        <div className="prestudy-question numeric-question">
          <label htmlFor="musical-training-years"><span className="prestudy-number">05</span>How many years of formal musical training do you have?<span className="prestudy-required">REQUIRED</span></label>
          <div className="numeric-input-wrap"><input id="musical-training-years" type="number" min="0" step="any" required value={answers.formalMusicalTrainingYears} onChange={(event) => {
            const rawValue = event.currentTarget.value
            const numericValue = Number(rawValue)
            onChange({ ...answers, formalMusicalTrainingYears: rawValue === '' ? '' : Number.isFinite(numericValue) ? Math.max(0, numericValue) : '' })
          }} /><span>years</span></div>
        </div>

        <fieldset className="prestudy-question frequency-question">
          <legend><span className="prestudy-number">06</span>How frequently do you play video games?<span className="prestudy-required">REQUIRED</span></legend>
          <div className="prestudy-options frequency-options">
            {gameFrequencyOptions.map((option) => (
              <label className={`prestudy-choice ${answers.gameFrequency === option ? 'selected' : ''}`} key={option}>
                <input type="radio" name="gameFrequency" value={option} checked={answers.gameFrequency === option} onChange={() => onChange({ ...answers, gameFrequency: option as GameFrequency })} />
                <span className="radio-indicator" />{option}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="prestudy-question styles-question">
          <legend><span className="prestudy-number">07</span>How familiar are you with each target style?<span className="prestudy-required">REQUIRED</span></legend>
          <p className="familiarity-guidance">1 = Not familiar &nbsp; · &nbsp; 2 = Slightly familiar &nbsp; · &nbsp; 3 = Moderately familiar &nbsp; · &nbsp; 4 = Very familiar &nbsp; · &nbsp; 5 = Extremely familiar</p>
          <div className="familiarity-list">
            {targetStyles.map((style) => <FamiliarityScale key={style} style={style} value={answers.styleFamiliarity[style]} onChange={(value) => setStyleFamiliarity(style, value)} />)}
          </div>
        </fieldset>
      </div>

      <div className="prestudy-messages" aria-live="polite">
        {answers.age18Plus === 'No' && <p className="prestudy-age-error" role="alert">This study is limited to participants aged 18 or older. You cannot continue.</p>}
        {!complete && <p className="prestudy-completion-hint">Answer each question to continue. Style familiarity is collected for analysis only and does not determine eligibility.</p>}
      </div>
      <div className="page-actions"><button className="button button-ghost" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button-primary" type="button" disabled={!canContinue} onClick={() => { if (canContinue) onContinue() }}>Continue to listening study <ArrowRight size={17} /></button></div>
    </div>
  )
}
