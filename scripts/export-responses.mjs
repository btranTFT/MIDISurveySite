import { writeFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Run this script with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY supplied by Vercel environment variables.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const responses = []
const pageSize = 1000
for (let offset = 0; ; offset += pageSize) {
  const { data, error } = await supabase
    .from('survey_responses')
    .select('participant_id, started_at, submitted_at, eligibility, background, tracks, final_evaluation')
    .order('submitted_at', { ascending: true })
    .range(offset, offset + pageSize - 1)

  if (error) {
    console.error(`Could not export responses: ${error.message}`)
    process.exit(1)
  }
  responses.push(...(data ?? []))
  if (!data || data.length < pageSize) break
}

const columns = [
  'participant_id', 'started_at', 'submitted_at',
  'age_18_or_older', 'voluntary_agreement', 'hearing_status', 'headphones_or_earphones',
  'video_game_music_familiarity', 'formal_musical_training', 'target_console_style_familiarity', 'device_type', 'other_device',
  'track_id', 'target_style',
  'original_anonymous_version', 'original_actual_condition', 'original_replay_count', 'original_response_time',
  'version_a_anonymous_version', 'version_a_actual_condition', 'version_a_style_match_rating', 'version_a_audio_quality_rating', 'version_a_melody_preservation_rating', 'version_a_rhythm_preservation_rating', 'version_a_replay_count', 'version_a_response_time',
  'version_b_anonymous_version', 'version_b_actual_condition', 'version_b_style_match_rating', 'version_b_audio_quality_rating', 'version_b_melody_preservation_rating', 'version_b_rhythm_preservation_rating', 'version_b_replay_count', 'version_b_response_time',
  'preferred_version', 'style_match_choice', 'artifact_flags', 'artifact_comment', 'comment',
  'overall_style_convincing', 'musical_identity_preservation', 'system_usefulness', 'most_influential_factor', 'rating_confidence', 'strongest_aspect', 'suggested_improvement',
]

function flattenResponse(participant) {
  const eligibility = participant.eligibility ?? {}
  const background = participant.background ?? {}
  const finalEvaluation = participant.final_evaluation ?? {}

  return (participant.tracks ?? []).map((track) => ({
    participant_id: participant.participant_id,
    started_at: participant.started_at,
    submitted_at: participant.submitted_at,
    age_18_or_older: eligibility.age_18_or_older,
    voluntary_agreement: eligibility.voluntary_agreement,
    hearing_status: eligibility.hearing_status,
    headphones_or_earphones: eligibility.headphones_or_earphones,
    video_game_music_familiarity: background.video_game_music_familiarity,
    formal_musical_training: background.formal_musical_training,
    target_console_style_familiarity: background.target_console_style_familiarity,
    device_type: background.device_type,
    other_device: background.other_device,
    track_id: track.track_id,
    target_style: track.target_style,
    original_anonymous_version: track.original?.anonymous_version,
    original_actual_condition: track.original?.actual_condition,
    original_replay_count: track.original?.replay_count,
    original_response_time: track.original?.response_time,
    version_a_anonymous_version: track.version_a?.anonymous_version,
    version_a_actual_condition: track.version_a?.actual_condition,
    version_a_style_match_rating: track.version_a?.style_match_rating,
    version_a_audio_quality_rating: track.version_a?.audio_quality_rating,
    version_a_melody_preservation_rating: track.version_a?.melody_preservation_rating,
    version_a_rhythm_preservation_rating: track.version_a?.rhythm_preservation_rating,
    version_a_replay_count: track.version_a?.replay_count,
    version_a_response_time: track.version_a?.response_time,
    version_b_anonymous_version: track.version_b?.anonymous_version,
    version_b_actual_condition: track.version_b?.actual_condition,
    version_b_style_match_rating: track.version_b?.style_match_rating,
    version_b_audio_quality_rating: track.version_b?.audio_quality_rating,
    version_b_melody_preservation_rating: track.version_b?.melody_preservation_rating,
    version_b_rhythm_preservation_rating: track.version_b?.rhythm_preservation_rating,
    version_b_replay_count: track.version_b?.replay_count,
    version_b_response_time: track.version_b?.response_time,
    preferred_version: track.preferred_version,
    style_match_choice: track.style_match_choice,
    artifact_flags: JSON.stringify(track.artifact_flags ?? []),
    artifact_comment: track.artifact_comment,
    comment: track.comment,
    overall_style_convincing: finalEvaluation.overall_style_convincing,
    musical_identity_preservation: finalEvaluation.musical_identity_preservation,
    system_usefulness: finalEvaluation.system_usefulness,
    most_influential_factor: finalEvaluation.most_influential_factor,
    rating_confidence: finalEvaluation.rating_confidence,
    strongest_aspect: finalEvaluation.strongest_aspect,
    suggested_improvement: finalEvaluation.suggested_improvement,
  }))
}

function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

const rows = responses.flatMap(flattenResponse)
const csv = [columns.map(csvCell).join(','), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))].join('\r\n')
const suffix = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')
const filename = `survey-responses-${suffix}.csv`
await writeFile(filename, `\uFEFF${csv}`, 'utf8')
console.log(`Exported ${responses.length} participants (${rows.length} track rows) to ${filename}`)
