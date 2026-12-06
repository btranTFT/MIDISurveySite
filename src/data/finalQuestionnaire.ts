import { targetStyles } from './preStudy'

export interface FinalQuestionnaireAnswers {
  overallSuitability: number | null
  easiestStyleToRecognize: string
  mostConvincingStyle: string
  strengthsOrWeaknesses: string
}

export function createEmptyFinalQuestionnaire(): FinalQuestionnaireAnswers {
  return {
    overallSuitability: null,
    easiestStyleToRecognize: '',
    mostConvincingStyle: '',
    strengthsOrWeaknesses: '',
  }
}

export function sanitizeFinalQuestionnaire(value: unknown, legacyFeedback = ''): FinalQuestionnaireAnswers {
  if (!value || typeof value !== 'object') {
    return { ...createEmptyFinalQuestionnaire(), strengthsOrWeaknesses: legacyFeedback }
  }

  const saved = value as Partial<FinalQuestionnaireAnswers>
  const suitability = saved.overallSuitability
  return {
    overallSuitability: typeof suitability === 'number' && Number.isInteger(suitability) && suitability >= 0 && suitability <= 100 ? suitability : null,
    easiestStyleToRecognize: targetStyles.includes(saved.easiestStyleToRecognize ?? '') ? saved.easiestStyleToRecognize! : '',
    mostConvincingStyle: targetStyles.includes(saved.mostConvincingStyle ?? '') ? saved.mostConvincingStyle! : '',
    strengthsOrWeaknesses: typeof saved.strengthsOrWeaknesses === 'string' ? saved.strengthsOrWeaknesses : legacyFeedback,
  }
}

export function isFinalQuestionnaireComplete(answers: FinalQuestionnaireAnswers) {
  return typeof answers.overallSuitability === 'number' &&
    Number.isInteger(answers.overallSuitability) &&
    answers.overallSuitability >= 0 && answers.overallSuitability <= 100 &&
    targetStyles.includes(answers.easiestStyleToRecognize) &&
    targetStyles.includes(answers.mostConvincingStyle)
}
