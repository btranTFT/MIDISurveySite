import type { Condition, Track } from './tracks'

export const metricQuestions = [
  { key: 'style_match_rating', question: 'How well does this version match the target console style?', low: 'Not at all', middle: 'Moderately', high: 'Extremely well' },
  { key: 'audio_quality_rating', question: 'How would you rate the technical audio quality of this version?', low: 'Unacceptable', middle: 'Acceptable', high: 'Excellent' },
  { key: 'melody_preservation_rating', question: 'How closely does the melody remain recognizable compared with the reference?', low: 'Not recognizable', middle: 'Partially recognizable', high: 'Nearly identical' },
  { key: 'rhythm_preservation_rating', question: 'How closely does the rhythm and timing remain consistent with the reference?', low: 'Not consistent', middle: 'Partially consistent', high: 'Nearly identical' },
] as const

export type MetricKey = typeof metricQuestions[number]['key']
export type MetricAnswer = number | ''
export type VersionChoice = 'A' | 'B' | 'none' | ''

export const artifactOptions = [
  'No',
  'Glitches or clicks',
  'Abrupt transitions',
  'Timing drift',
  'Missing or altered notes',
  'Unnatural instruments',
  'Excessive repetition',
  'Noise or distortion',
  'Other',
]

interface VersionResponseBase {
  actual_condition: Condition
  replay_count: number
  response_time: number
  play_count: number
}

export interface ComparisonVersionResponse extends VersionResponseBase {
  anonymous_version: 'Version A' | 'Version B'
  style_match_rating: MetricAnswer
  audio_quality_rating: MetricAnswer
  melody_preservation_rating: MetricAnswer
  rhythm_preservation_rating: MetricAnswer
}

export interface TrackResponse {
  track_id: string
  target_style: string
  original: VersionResponseBase & { anonymous_version: 'Original' }
  version_a: ComparisonVersionResponse
  version_b: ComparisonVersionResponse
  preferred_version: VersionChoice
  style_match_choice: VersionChoice
  artifact_flags: string[]
  artifact_comment: string
  comment: string
}

export interface SubmittedTrackResponse extends Omit<TrackResponse, 'original' | 'version_a' | 'version_b'> {
  original: Omit<TrackResponse['original'], 'play_count'>
  version_a: Omit<TrackResponse['version_a'], 'play_count'>
  version_b: Omit<TrackResponse['version_b'], 'play_count'>
}

function emptyVersion(anonymousVersion: 'Version A' | 'Version B', condition: Condition): ComparisonVersionResponse {
  return {
    anonymous_version: anonymousVersion,
    actual_condition: condition,
    style_match_rating: '',
    audio_quality_rating: '',
    melody_preservation_rating: '',
    rhythm_preservation_rating: '',
    replay_count: 0,
    response_time: 0,
    play_count: 0,
  }
}

export function createEmptyTrackResponse(track: Track): TrackResponse {
  return {
    track_id: track.id,
    target_style: track.targetStyle,
    original: { anonymous_version: 'Original', actual_condition: 'original', replay_count: 0, response_time: 0, play_count: 0 },
    version_a: emptyVersion('Version A', track.versions[1].condition),
    version_b: emptyVersion('Version B', track.versions[2].condition),
    preferred_version: '',
    style_match_choice: '',
    artifact_flags: [],
    artifact_comment: '',
    comment: '',
  }
}

function validMetric(value: unknown): MetricAnswer {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100 ? value : ''
}

function replayData(saved: Record<string, unknown> | undefined) {
  const playCount = typeof saved?.play_count === 'number' && Number.isInteger(saved.play_count) && saved.play_count >= 0
    ? saved.play_count
    : typeof saved?.playCount === 'number' && Number.isInteger(saved.playCount) && saved.playCount >= 0
      ? saved.playCount
      : 0
  const legacyReplayCount = typeof saved?.replay_count === 'number' && Number.isInteger(saved.replay_count) && saved.replay_count >= 0
    ? saved.replay_count
    : Math.max(0, playCount - 1)
  return { play_count: playCount, replay_count: legacyReplayCount }
}

function responseTime(saved: Record<string, unknown> | undefined) {
  return typeof saved?.response_time === 'number' && Number.isFinite(saved.response_time) && saved.response_time >= 0 ? saved.response_time : 0
}

function sanitizeComparisonVersion(value: unknown, label: 'Version A' | 'Version B', condition: Condition): ComparisonVersionResponse {
  const saved = value && typeof value === 'object' ? value as Record<string, unknown> : undefined
  const replay = replayData(saved)
  return {
    anonymous_version: label,
    actual_condition: condition,
    style_match_rating: validMetric(saved?.style_match_rating ?? saved?.styleMatch),
    audio_quality_rating: validMetric(saved?.audio_quality_rating ?? saved?.technicalQuality),
    melody_preservation_rating: validMetric(saved?.melody_preservation_rating ?? saved?.melodicIdentity),
    rhythm_preservation_rating: validMetric(saved?.rhythm_preservation_rating ?? saved?.rhythmicIdentity),
    replay_count: replay.replay_count,
    response_time: responseTime(saved),
    play_count: replay.play_count,
  }
}

export function sanitizeTrackResponse(value: unknown, track: Track): TrackResponse {
  const saved = value && typeof value === 'object' ? value as Record<string, unknown> : {}
  const originalSaved = saved.original && typeof saved.original === 'object' ? saved.original as Record<string, unknown> : undefined
  const originalReplay = replayData(originalSaved)
  const legacyComparison = saved.comparison && typeof saved.comparison === 'object' ? saved.comparison as Record<string, unknown> : {}
  const preferred = saved.preferred_version ?? legacyComparison.preferredVersion
  const styleChoice = saved.style_match_choice
  const rawArtifacts = Array.isArray(saved.artifact_flags) ? saved.artifact_flags : Array.isArray(legacyComparison.artifacts) ? legacyComparison.artifacts : []
  const validArtifacts = rawArtifacts.filter((flag): flag is string => artifactOptions.includes(flag))
  const artifactFlags = validArtifacts.includes('No') ? ['No'] : [...new Set(validArtifacts)]

  return {
    track_id: track.id,
    target_style: track.targetStyle,
    original: {
      anonymous_version: 'Original',
      actual_condition: 'original',
      replay_count: originalReplay.replay_count,
      response_time: responseTime(originalSaved),
      play_count: originalReplay.play_count,
    },
    version_a: sanitizeComparisonVersion(saved.version_a ?? saved.versionA, 'Version A', track.versions[1].condition),
    version_b: sanitizeComparisonVersion(saved.version_b ?? saved.versionB, 'Version B', track.versions[2].condition),
    preferred_version: preferred === 'A' || preferred === 'B' || preferred === 'none' ? preferred : '',
    style_match_choice: styleChoice === 'A' || styleChoice === 'B' || styleChoice === 'none' ? styleChoice : '',
    artifact_flags: artifactFlags,
    artifact_comment: typeof saved.artifact_comment === 'string' ? saved.artifact_comment : typeof legacyComparison.otherArtifact === 'string' ? legacyComparison.otherArtifact : '',
    comment: typeof saved.comment === 'string' ? saved.comment : '',
  }
}

export function isTrackResponseComplete(response: TrackResponse) {
  const ratingsComplete = [response.version_a, response.version_b].every((version) =>
    metricQuestions.every(({ key }) => typeof version[key] === 'number'),
  )
  return ratingsComplete &&
    response.preferred_version !== '' &&
    response.style_match_choice !== '' &&
    response.artifact_flags.length >= 1 &&
    (!response.artifact_flags.includes('Other') || response.artifact_comment.trim().length > 0)
}

export function submittedTrackResponse(response: TrackResponse, elapsedSeconds: number): SubmittedTrackResponse {
  const responseTime = Math.max(0, Math.round(elapsedSeconds * 1000) / 1000)
  const { play_count: _originalPlayCount, ...original } = response.original
  const { play_count: _versionAPlayCount, ...versionA } = response.version_a
  const { play_count: _versionBPlayCount, ...versionB } = response.version_b
  return {
    ...response,
    original: { ...original, response_time: responseTime },
    version_a: { ...versionA, response_time: responseTime },
    version_b: { ...versionB, response_time: responseTime },
  }
}

export function withTrackResponseTime(response: TrackResponse, elapsedSeconds: number): TrackResponse {
  const responseTime = Math.max(0, Math.round(elapsedSeconds * 1000) / 1000)
  return {
    ...response,
    original: { ...response.original, response_time: responseTime },
    version_a: { ...response.version_a, response_time: responseTime },
    version_b: { ...response.version_b, response_time: responseTime },
  }
}