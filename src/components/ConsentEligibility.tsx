import { ArrowRight } from 'lucide-react'
import { isEligibilityComplete, isEligible, type EligibilityAnswers } from '../data/participant'
import { ChoiceQuestion } from './ChoiceQuestion'

interface ConsentEligibilityProps {
  answers: EligibilityAnswers
  onChange: (answers: EligibilityAnswers) => void
  onContinue: () => void
}

export function ConsentEligibility({ answers, onChange, onContinue }: ConsentEligibilityProps) {
  const complete = isEligibilityComplete(answers)
  const eligible = isEligible(answers)
  const hasDisqualifyingAnswer = answers.age_18_or_older === 'No' ||
    answers.voluntary_agreement === 'I do not agree' ||
    answers.hearing_status === 'No' || answers.hearing_status === 'Unsure' ||
    answers.headphones_or_earphones === 'No'

  const setAnswer = (key: keyof EligibilityAnswers, value: string) => onChange({ ...answers, [key]: value } as EligibilityAnswers)

  return (
    <div className="content-page pre-study-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> CONSENT & ELIGIBILITY</div>
      <h1>Before you<br /><span>begin the study.</span></h1>
      <p className="page-lead">Please confirm each statement to continue.</p>
      <div className="prestudy-form">
        <ChoiceQuestion number="01" question="I confirm that I am at least 18 years old." name="age_18_or_older" options={['Yes', 'No']} value={answers.age_18_or_older} onChange={(value) => setAnswer('age_18_or_older', value)} />
        <ChoiceQuestion number="02" question="I understand that participation is voluntary and that I may stop at any time." name="voluntary_agreement" options={['I agree', 'I do not agree']} value={answers.voluntary_agreement} onChange={(value) => setAnswer('voluntary_agreement', value)} />
        <ChoiceQuestion number="03" question="Do you have normal or corrected-to-normal hearing?" name="hearing_status" options={['Yes', 'No', 'Unsure']} value={answers.hearing_status} onChange={(value) => setAnswer('hearing_status', value)} />
        <ChoiceQuestion number="04" question="Will you use headphones or earphones?" name="headphones_or_earphones" options={['Yes', 'No']} value={answers.headphones_or_earphones} onChange={(value) => setAnswer('headphones_or_earphones', value)} />
      </div>
      {hasDisqualifyingAnswer && <p className="prestudy-age-error" role="alert">You cannot continue. This study requires participants to be at least 18, agree to voluntary participation, have normal or corrected-to-normal hearing, and use headphones or earphones.</p>}
      <div className="page-actions consent-actions"><span /> <button className="button button-primary" type="button" disabled={!complete || !eligible} onClick={() => { if (complete && eligible) onContinue() }}>Continue <ArrowRight size={17} /></button></div>
    </div>
  )
}
