export const targetStyles = [
  'Super Nintendo Entertainment System (SNES)',
  'Game Boy Advance (GBA)',
  'Nintendo DS (NDS)',
  'Wii',
]

export const gameFrequencyOptions = [
  'Never',
  'Less than once a month',
  '1–3 times a month',
  '1–3 times a week',
  'Daily or almost daily',
] as const

export type YesNoAnswer = 'Yes' | 'No' | ''
export type GameFrequency = typeof gameFrequencyOptions[number]

export interface PreStudyAnswers {
  age18Plus: YesNoAnswer
  normalHearing: YesNoAnswer
  headphones: YesNoAnswer
  quietEnvironment: YesNoAnswer
  formalMusicalTrainingYears: number | ''
  gameFrequency: GameFrequency | ''
  styleFamiliarity: Partial<Record<string, number>>
}

export function createEmptyPreStudyAnswers(): PreStudyAnswers {
  return {
    age18Plus: '',
    normalHearing: '',
    headphones: '',
    quietEnvironment: '',
    formalMusicalTrainingYears: '',
    gameFrequency: '',
    styleFamiliarity: {},
  }
}

export function isPreStudyComplete(answers: PreStudyAnswers) {
  return answers.age18Plus !== '' &&
    answers.normalHearing !== '' &&
    answers.headphones !== '' &&
    answers.quietEnvironment !== '' &&
    typeof answers.formalMusicalTrainingYears === 'number' &&
    Number.isFinite(answers.formalMusicalTrainingYears) &&
    answers.formalMusicalTrainingYears >= 0 &&
    answers.gameFrequency !== '' &&
    targetStyles.every((style) => {
      const score = answers.styleFamiliarity[style]
      return typeof score === 'number' && Number.isInteger(score) && score >= 1 && score <= 5
    })
}
