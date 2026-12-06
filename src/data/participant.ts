export type YesNoAnswer = 'Yes' | 'No' | ''
export type ConsentAgreement = 'I agree' | 'I do not agree' | ''
export type HearingStatus = 'Yes' | 'No' | 'Unsure' | ''

export interface EligibilityAnswers {
  age_18_or_older: YesNoAnswer
  voluntary_agreement: ConsentAgreement
  hearing_status: HearingStatus
  headphones_or_earphones: YesNoAnswer
}

export const familiarityOptions = ['Not familiar', 'Slightly familiar', 'Moderately familiar', 'Very familiar', 'Extremely familiar'] as const
export const confidenceOptions = ['Not confident', 'Slightly confident', 'Moderately confident', 'Very confident', 'Extremely confident'] as const
export const musicalTrainingOptions = ['None', 'Less than 1 year', '1–3 years', '4–6 years', 'More than 6 years'] as const
export const deviceOptions = ['Over-ear headphones', 'Earbuds', 'Laptop or desktop speakers', 'Other'] as const
export const finalEvaluationFactors = [
  'Style authenticity',
  'Melody preservation',
  'Rhythm preservation',
  'Audio quality',
  'Instrument sounds',
  'Musical coherence',
  'Unwanted artifacts',
  'Overall game suitability',
] as const

export interface ListenerBackgroundAnswers {
  video_game_music_familiarity: string
  formal_musical_training: string
  target_console_style_familiarity: string
  device_type: string
  other_device: string
}

export interface FinalEvaluationAnswers {
  overall_style_convincing: number | null
  musical_identity_preservation: number | null
  system_usefulness: number | null
  most_influential_factor: string
  rating_confidence: string
  strongest_aspect: string
  suggested_improvement: string
}

export function createEmptyEligibility(): EligibilityAnswers {
  return { age_18_or_older: '', voluntary_agreement: '', hearing_status: '', headphones_or_earphones: '' }
}

export function createEmptyBackground(): ListenerBackgroundAnswers {
  return { video_game_music_familiarity: '', formal_musical_training: '', target_console_style_familiarity: '', device_type: '', other_device: '' }
}

export function createEmptyFinalEvaluation(): FinalEvaluationAnswers {
  return { overall_style_convincing: null, musical_identity_preservation: null, system_usefulness: null, most_influential_factor: '', rating_confidence: '', strongest_aspect: '', suggested_improvement: '' }
}

export function isEligibilityComplete(answers: EligibilityAnswers) {
  return answers.age_18_or_older !== '' && answers.voluntary_agreement !== '' && answers.hearing_status !== '' && answers.headphones_or_earphones !== ''
}

export function isEligible(answers: EligibilityAnswers) {
  return answers.age_18_or_older === 'Yes' &&
    answers.voluntary_agreement === 'I agree' &&
    answers.hearing_status === 'Yes' &&
    answers.headphones_or_earphones === 'Yes'
}

export function isBackgroundComplete(answers: ListenerBackgroundAnswers) {
  return familiarityOptions.includes(answers.video_game_music_familiarity as typeof familiarityOptions[number]) &&
    musicalTrainingOptions.includes(answers.formal_musical_training as typeof musicalTrainingOptions[number]) &&
    familiarityOptions.includes(answers.target_console_style_familiarity as typeof familiarityOptions[number]) &&
    deviceOptions.includes(answers.device_type as typeof deviceOptions[number]) &&
    (answers.device_type !== 'Other' || answers.other_device.trim().length > 0)
}

export function isFinalEvaluationComplete(answers: FinalEvaluationAnswers) {
  const validScore = (score: number | null) => typeof score === 'number' && Number.isInteger(score) && score >= 0 && score <= 100
  return validScore(answers.overall_style_convincing) &&
    validScore(answers.musical_identity_preservation) &&
    validScore(answers.system_usefulness) &&
    finalEvaluationFactors.includes(answers.most_influential_factor as typeof finalEvaluationFactors[number]) &&
    confidenceOptions.includes(answers.rating_confidence as typeof confidenceOptions[number])
}
