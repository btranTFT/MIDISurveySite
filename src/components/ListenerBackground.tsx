import { ArrowLeft, ArrowRight } from 'lucide-react'
import { deviceOptions, familiarityOptions, isBackgroundComplete, musicalTrainingOptions, type ListenerBackgroundAnswers } from '../data/participant'
import { ChoiceQuestion } from './ChoiceQuestion'

interface ListenerBackgroundProps {
  answers: ListenerBackgroundAnswers
  onChange: (answers: ListenerBackgroundAnswers) => void
  onBack: () => void
  onContinue: () => void
}

export function ListenerBackground({ answers, onChange, onBack, onContinue }: ListenerBackgroundProps) {
  const complete = isBackgroundComplete(answers)
  const setAnswer = (key: keyof ListenerBackgroundAnswers, value: string) => onChange({ ...answers, [key]: value })

  return (
    <div className="content-page pre-study-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> LISTENER BACKGROUND</div>
      <h1>A little about<br /><span>your listening.</span></h1>
      <p className="page-lead">These answers help us understand your listening experience.</p>
      <div className="prestudy-form">
        <ChoiceQuestion number="01" question="How familiar are you with video-game music?" name="video_game_music_familiarity" options={familiarityOptions} value={answers.video_game_music_familiarity} onChange={(value) => setAnswer('video_game_music_familiarity', value)} />
        <ChoiceQuestion number="02" question="How much formal musical training do you have?" name="formal_musical_training" options={musicalTrainingOptions} value={answers.formal_musical_training} onChange={(value) => setAnswer('formal_musical_training', value)} />
        <ChoiceQuestion number="03" question="How familiar are you with the target console style?" name="target_console_style_familiarity" options={familiarityOptions} value={answers.target_console_style_familiarity} onChange={(value) => setAnswer('target_console_style_familiarity', value)} />
        <ChoiceQuestion number="04" question="What device will you use?" name="device_type" options={deviceOptions} value={answers.device_type} onChange={(value) => setAnswer('device_type', value)} />
        {answers.device_type === 'Other' && <div className="numeric-question other-device-field"><label htmlFor="other-device"><span className="prestudy-number">SPECIFY</span>Please specify the device.<span className="prestudy-required">REQUIRED</span></label><input id="other-device" type="text" required value={answers.other_device} onChange={(event) => setAnswer('other_device', event.currentTarget.value)} /></div>}
      </div>
      {!complete && <p className="prestudy-completion-hint">Answer each question to continue.</p>}
      <div className="page-actions"><button className="button button-ghost" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button-primary" type="button" disabled={!complete} onClick={() => { if (complete) onContinue() }}>Continue to instructions <ArrowRight size={17} /></button></div>
    </div>
  )
}
