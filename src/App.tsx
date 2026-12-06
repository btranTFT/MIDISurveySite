import { useEffect, useRef, useState } from 'react'
import { AudioLines, Check, Headphones, LockKeyhole, Radio } from 'lucide-react'
import { tracks } from './data/tracks'
import { createEmptyTrackResponse, isTrackResponseComplete, sanitizeTrackResponse, submittedTrackResponse, type TrackResponse } from './data/trackResponse'
import {
  createEmptyBackground,
  createEmptyEligibility,
  createEmptyFinalEvaluation,
  confidenceOptions,
  deviceOptions,
  familiarityOptions,
  finalEvaluationFactors,
  isBackgroundComplete,
  isEligible,
  isEligibilityComplete,
  isFinalEvaluationComplete,
  musicalTrainingOptions,
  type EligibilityAnswers,
  type FinalEvaluationAnswers,
  type ListenerBackgroundAnswers,
} from './data/participant'
import { ProgressBar } from './components/ProgressBar'
import { InstructionsScreen, ThankYouScreen, WelcomeScreen } from './components/Screens'
import { ConsentEligibility } from './components/ConsentEligibility'
import { ListenerBackground } from './components/ListenerBackground'
import { FinalEvaluation } from './components/FinalEvaluation'
import { TrackSurvey } from './components/TrackSurvey'

type Screen = 'welcome' | 'consent' | 'background' | 'instructions' | 'track' | 'final-evaluation' | 'thank-you'
type SubmissionStatus = 'idle' | 'submitting' | 'failed'

interface SurveyState {
  screen: Screen
  trackIndex: number
  participant_id: string
  started_at: string
  eligibility: EligibilityAnswers
  background: ListenerBackgroundAnswers
  responses: Record<string, TrackResponse>
  final_evaluation: FinalEvaluationAnswers
  submitted_at: string
}

const STORAGE_KEY = 'side-a-listening-survey-v1'

function createParticipantId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `participant-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function newSurvey(): SurveyState {
  return {
    screen: 'welcome',
    trackIndex: 0,
    participant_id: '',
    started_at: '',
    eligibility: createEmptyEligibility(),
    background: createEmptyBackground(),
    responses: Object.fromEntries(tracks.map((track) => [track.id, createEmptyTrackResponse(track)])),
    final_evaluation: createEmptyFinalEvaluation(),
    submitted_at: '',
  }
}

function sanitizeEligibility(value: unknown): EligibilityAnswers {
  const saved = value && typeof value === 'object' ? value as Partial<EligibilityAnswers> : {}
  return {
    age_18_or_older: saved.age_18_or_older === 'Yes' || saved.age_18_or_older === 'No' ? saved.age_18_or_older : '',
    voluntary_agreement: saved.voluntary_agreement === 'I agree' || saved.voluntary_agreement === 'I do not agree' ? saved.voluntary_agreement : '',
    hearing_status: saved.hearing_status === 'Yes' || saved.hearing_status === 'No' || saved.hearing_status === 'Unsure' ? saved.hearing_status : '',
    headphones_or_earphones: saved.headphones_or_earphones === 'Yes' || saved.headphones_or_earphones === 'No' ? saved.headphones_or_earphones : '',
  }
}

function sanitizeBackground(value: unknown): ListenerBackgroundAnswers {
  const saved = value && typeof value === 'object' ? value as Partial<ListenerBackgroundAnswers> : {}
  return {
    video_game_music_familiarity: familiarityOptions.includes(saved.video_game_music_familiarity as typeof familiarityOptions[number]) ? saved.video_game_music_familiarity! : '',
    formal_musical_training: musicalTrainingOptions.includes(saved.formal_musical_training as typeof musicalTrainingOptions[number]) ? saved.formal_musical_training! : '',
    target_console_style_familiarity: familiarityOptions.includes(saved.target_console_style_familiarity as typeof familiarityOptions[number]) ? saved.target_console_style_familiarity! : '',
    device_type: deviceOptions.includes(saved.device_type as typeof deviceOptions[number]) ? saved.device_type! : '',
    other_device: typeof saved.other_device === 'string' ? saved.other_device : '',
  }
}

function sanitizeFinalEvaluation(value: unknown): FinalEvaluationAnswers {
  if (!value || typeof value !== 'object') return createEmptyFinalEvaluation()
  const saved = value as Partial<FinalEvaluationAnswers>
  const score = (answer: unknown) => typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer <= 100 ? answer : null
  return {
    overall_style_convincing: score(saved.overall_style_convincing),
    musical_identity_preservation: score(saved.musical_identity_preservation),
    system_usefulness: score(saved.system_usefulness),
    most_influential_factor: finalEvaluationFactors.includes(saved.most_influential_factor as typeof finalEvaluationFactors[number]) ? saved.most_influential_factor! : '',
    rating_confidence: confidenceOptions.includes(saved.rating_confidence as typeof confidenceOptions[number]) ? saved.rating_confidence! : '',
    strongest_aspect: typeof saved.strongest_aspect === 'string' ? saved.strongest_aspect : '',
    suggested_improvement: typeof saved.suggested_improvement === 'string' ? saved.suggested_improvement : '',
  }
}

function loadSurvey(): SurveyState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return newSurvey()
    const parsed = JSON.parse(stored) as Record<string, unknown>
    const allowedScreens: Screen[] = ['welcome', 'consent', 'background', 'instructions', 'track', 'final-evaluation', 'thank-you']
    const storedScreen = typeof parsed.screen === 'string' ? parsed.screen : 'welcome'
    if (!allowedScreens.includes(storedScreen as Screen) && !['pre-study', 'final-questionnaire', 'feedback'].includes(storedScreen)) return newSurvey()
    const oldTracks = Array.isArray(parsed.tracks) ? parsed.tracks as Record<string, unknown>[] : []
    const oldResponses = parsed.responses && typeof parsed.responses === 'object' ? parsed.responses as Record<string, unknown> : {}
    const responseById = { ...oldResponses, ...Object.fromEntries(oldTracks.map((response) => [response.track_id, response])) }
    const responses = Object.fromEntries(tracks.map((track) => [track.id, sanitizeTrackResponse(responseById[track.id], track)]))
    const legacyPreStudy = parsed.preStudy && typeof parsed.preStudy === 'object' ? parsed.preStudy as Record<string, unknown> : undefined
    const eligibility = sanitizeEligibility(parsed.eligibility ?? (legacyPreStudy ? {
      age_18_or_older: legacyPreStudy.age18Plus,
    } : undefined))
    const background = sanitizeBackground(parsed.background)
    const final_evaluation = sanitizeFinalEvaluation(parsed.final_evaluation ?? (parsed.finalQuestionnaire && typeof parsed.finalQuestionnaire === 'object' ? {
      system_usefulness: (parsed.finalQuestionnaire as Record<string, unknown>).overallSuitability,
      strongest_aspect: (parsed.finalQuestionnaire as Record<string, unknown>).strengthsOrWeaknesses,
    } : undefined))

    let screen: string = storedScreen
    if (screen === 'pre-study') screen = 'background'
    if (screen === 'final-questionnaire' || screen === 'feedback') screen = 'final-evaluation'
    if (screen !== 'welcome' && (!isEligibilityComplete(eligibility) || !isEligible(eligibility))) screen = 'consent'
    else if (['instructions', 'track', 'final-evaluation', 'thank-you'].includes(screen) && !isBackgroundComplete(background)) screen = 'background'
    else if (screen === 'thank-you' && (!isFinalEvaluationComplete(final_evaluation) || !parsed.submitted_at)) screen = 'final-evaluation'

    return {
      screen: screen as Screen,
      trackIndex: typeof parsed.trackIndex === 'number' && Number.isInteger(parsed.trackIndex) ? Math.min(Math.max(parsed.trackIndex, 0), tracks.length - 1) : 0,
      participant_id: typeof parsed.participant_id === 'string' && parsed.participant_id ? parsed.participant_id : screen === 'welcome' ? '' : createParticipantId(),
      started_at: typeof parsed.started_at === 'string' && parsed.started_at ? parsed.started_at : screen === 'welcome' ? '' : new Date().toISOString(),
      eligibility,
      background,
      responses,
      final_evaluation,
      submitted_at: typeof parsed.submitted_at === 'string' ? parsed.submitted_at : '',
    }
  } catch {
    return newSurvey()
  }
}

export default function App() {
  const [survey, setSurvey] = useState<SurveyState>(loadSurvey)
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle')
  const submissionLockRef = useRef(false)
  const { screen, trackIndex } = survey
  const currentTrack = tracks[trackIndex]
  const completed = tracks.filter((track) => isTrackResponseComplete(survey.responses[track.id])).length

  useEffect(() => {
    try {
      const { responses, ...state } = survey
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, tracks: tracks.map((track) => responses[track.id]) }))
    } catch {}
  }, [survey])

  const goTo = (nextScreen: Screen, nextIndex = trackIndex) => {
    setSurvey((previous) => ({ ...previous, screen: nextScreen, trackIndex: nextIndex }))
    window.scrollTo(0, 0)
  }

  const beginStudy = () => {
    setSurvey((previous) => ({ ...previous, participant_id: previous.participant_id || createParticipantId(), started_at: previous.started_at || new Date().toISOString(), screen: 'consent' }))
    window.scrollTo(0, 0)
  }

  const submitSurvey = async () => {
    if (submissionLockRef.current || survey.submitted_at) return
    if (!isEligible(survey.eligibility)) {
      goTo('consent')
      return
    }
    if (!isBackgroundComplete(survey.background)) {
      goTo('background')
      return
    }
    const incompleteTrack = tracks.findIndex((track) => !isTrackResponseComplete(survey.responses[track.id]))
    if (incompleteTrack >= 0) {
      goTo('track', incompleteTrack)
      return
    }
    if (!isFinalEvaluationComplete(survey.final_evaluation)) {
      goTo('final-evaluation')
      return
    }

    const submitted_at = new Date().toISOString()
    const finalResponse = {
      participant_id: survey.participant_id,
      started_at: survey.started_at,
      eligibility: survey.eligibility,
      background: survey.background,
      tracks: tracks.map((track) => submittedTrackResponse(survey.responses[track.id], survey.responses[track.id].original.response_time)),
      final_evaluation: {
        ...survey.final_evaluation,
        overall_style_convincing: survey.final_evaluation.overall_style_convincing as number,
        musical_identity_preservation: survey.final_evaluation.musical_identity_preservation as number,
        system_usefulness: survey.final_evaluation.system_usefulness as number,
      },
      submitted_at,
    }
    submissionLockRef.current = true
    setSubmissionStatus('submitting')
    try {
      const result = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalResponse),
      })
      const body = await result.json().catch(() => null) as { success?: boolean; message?: string } | null
      if (!result.ok || body?.success !== true) throw new Error(body?.message ?? 'Submission failed')

      console.log('Listening survey response saved:', finalResponse)
      setSubmissionStatus('idle')
      setSurvey((previous) => ({ ...previous, screen: 'thank-you', submitted_at }))
      window.scrollTo(0, 0)
    } catch {
      setSubmissionStatus('failed')
    } finally {
      submissionLockRef.current = false
    }
  }

  const onTrackNext = (response: TrackResponse) => {
    const nextScreen = trackIndex === tracks.length - 1 ? 'final-evaluation' : 'track'
    setSurvey((previous) => ({
      ...previous,
      responses: { ...previous.responses, [currentTrack.id]: response },
      screen: nextScreen,
      trackIndex: Math.min(trackIndex + 1, tracks.length - 1),
    }))
    window.scrollTo(0, 0)
  }

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><AudioLines size={21} /></div><span>side<span className="brand-accent">a</span><span className="brand-period">.</span></span></div><div className="sidebar-label">YOUR SESSION</div><div className="sidebar-active"><Radio size={18} /><span>Listening survey</span><span className="nav-dot" /></div><div className="sidebar-bottom"><div className="sidebar-art"><Headphones size={20} /><span>MADE FOR<br /><strong>MUSIC PEOPLE.</strong></span></div><p>A LITTLE SPACE TO<br />LISTEN & FEEL.</p></div></aside>
    <div className="main-shell"><header className="topbar"><div className="mobile-brand"><AudioLines size={19} /> side<span>a.</span></div><div className="topbar-title">THE LISTENING SESSION <span>/</span> VOL. 01</div><div className="session-badge"><LockKeyhole size={13} /> <span>YOUR LISTENING SESSION</span></div></header><main className="main-content">
      {screen !== 'welcome' && <div className="flow-top"><span className="flow-label">{screen === 'consent' ? 'CONSENT & ELIGIBILITY' : screen === 'background' ? 'LISTENER BACKGROUND' : screen === 'instructions' ? 'GETTING STARTED' : screen === 'track' ? `TRACK ${trackIndex + 1} OF ${tracks.length}` : screen === 'final-evaluation' ? 'FINAL EVALUATION' : 'ALL DONE'}</span><ProgressBar current={completed} total={tracks.length} /></div>}
      {screen === 'welcome' && <WelcomeScreen onNext={beginStudy} />}
      {screen === 'consent' && <ConsentEligibility answers={survey.eligibility} onChange={(eligibility) => setSurvey((previous) => ({ ...previous, eligibility }))} onContinue={() => { if (isEligibilityComplete(survey.eligibility) && isEligible(survey.eligibility)) goTo('background') }} />}
      {screen === 'background' && <ListenerBackground answers={survey.background} onChange={(background) => setSurvey((previous) => ({ ...previous, background }))} onBack={() => goTo('consent')} onContinue={() => { if (isBackgroundComplete(survey.background)) goTo('instructions') }} />}
      {screen === 'instructions' && <InstructionsScreen onBack={() => goTo('background')} onNext={() => goTo('track', 0)} />}
      {screen === 'track' && <TrackSurvey key={currentTrack.id} track={currentTrack} index={trackIndex} total={tracks.length} response={survey.responses[currentTrack.id]} onChange={(response) => setSurvey((previous) => ({ ...previous, responses: { ...previous.responses, [currentTrack.id]: response } }))} onBack={() => trackIndex === 0 ? goTo('instructions') : goTo('track', trackIndex - 1)} onNext={onTrackNext} />}
      {screen === 'final-evaluation' && <FinalEvaluation answers={survey.final_evaluation} submissionStatus={submissionStatus} onChange={(final_evaluation) => setSurvey((previous) => ({ ...previous, final_evaluation }))} onBack={() => goTo('track', tracks.length - 1)} onSubmit={submitSurvey} />}
      {screen === 'thank-you' && <ThankYouScreen onReset={() => { submissionLockRef.current = false; setSubmissionStatus('idle'); setSurvey(newSurvey()); window.scrollTo(0, 0) }} />}
    </main><footer className="site-footer"><span>© SIDE A LISTENING SESSION</span><span><Check size={13} /> MADE FOR YOUR EARS</span></footer></div>
  </div>
}