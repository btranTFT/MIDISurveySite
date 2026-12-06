import { z } from 'zod'
import { tracks } from '../src/data/tracks.js'

const condition = z.enum(['original', 'remapped', 'remapped_ml'])
const versionChoices = z.enum(['A', 'B', 'none'])
const timestamp = z.string().datetime({ offset: true })
const commonTrackFields = {
  replay_count: z.number().int().min(0),
  response_time: z.number().finite().min(0),
}

const originalSchema = z.object({
  anonymous_version: z.literal('Original'),
  actual_condition: z.literal('original'),
  ...commonTrackFields,
}).strict()

const comparisonVersionSchema = (label: 'Version A' | 'Version B') => z.object({
  anonymous_version: z.literal(label),
  actual_condition: condition,
  style_match_rating: z.number().int().min(0).max(100),
  audio_quality_rating: z.number().int().min(0).max(100),
  melody_preservation_rating: z.number().int().min(0).max(100),
  rhythm_preservation_rating: z.number().int().min(0).max(100),
  ...commonTrackFields,
}).strict()

const trackSchema = z.object({
  track_id: z.string().min(1).max(64),
  target_style: z.string().min(1).max(120),
  original: originalSchema,
  version_a: comparisonVersionSchema('Version A'),
  version_b: comparisonVersionSchema('Version B'),
  preferred_version: versionChoices,
  style_match_choice: versionChoices,
  artifact_flags: z.array(z.string().min(1).max(80)).min(1).max(9),
  artifact_comment: z.string().max(2000),
  comment: z.string().max(4000),
}).strict().superRefine((track, context) => {
  if (track.artifact_flags.includes('No') && track.artifact_flags.length > 1) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['artifact_flags'], message: 'No must be selected by itself.' })
  }
  if (track.artifact_flags.includes('Other') && !track.artifact_comment.trim()) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['artifact_comment'], message: 'Describe the Other artifact.' })
  }
})

export const submissionSchema = z.object({
  participant_id: z.string().min(8).max(100),
  started_at: timestamp,
  submitted_at: timestamp,
  eligibility: z.object({
    age_18_or_older: z.literal('Yes'),
    voluntary_agreement: z.literal('I agree'),
    hearing_status: z.literal('Yes'),
    headphones_or_earphones: z.literal('Yes'),
  }).strict(),
  background: z.object({
    video_game_music_familiarity: z.enum(['Not familiar', 'Slightly familiar', 'Moderately familiar', 'Very familiar', 'Extremely familiar']),
    formal_musical_training: z.enum(['None', 'Less than 1 year', '1–3 years', '4–6 years', 'More than 6 years']),
    target_console_style_familiarity: z.enum(['Not familiar', 'Slightly familiar', 'Moderately familiar', 'Very familiar', 'Extremely familiar']),
    device_type: z.enum(['Over-ear headphones', 'Earbuds', 'Laptop or desktop speakers', 'Other']),
    other_device: z.string().max(200),
  }).strict().superRefine((background, context) => {
    if (background.device_type === 'Other' && !background.other_device.trim()) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['other_device'], message: 'Specify the Other device.' })
    }
  }),
  tracks: z.array(trackSchema).length(tracks.length),
  final_evaluation: z.object({
    overall_style_convincing: z.number().int().min(0).max(100),
    musical_identity_preservation: z.number().int().min(0).max(100),
    system_usefulness: z.number().int().min(0).max(100),
    most_influential_factor: z.enum(['Style authenticity', 'Melody preservation', 'Rhythm preservation', 'Audio quality', 'Instrument sounds', 'Musical coherence', 'Unwanted artifacts', 'Overall game suitability']),
    rating_confidence: z.enum(['Not familiar', 'Slightly familiar', 'Moderately familiar', 'Very familiar', 'Extremely familiar']),
    strongest_aspect: z.string().max(4000),
    suggested_improvement: z.string().max(4000),
  }).strict(),
}).strict()

export type Submission = z.infer<typeof submissionSchema>

export function validateTrackMappings(submission: Submission) {
  if (new Set(submission.tracks.map((track) => track.track_id)).size !== tracks.length) return false

  return tracks.every((definition) => {
    const response = submission.tracks.find((track) => track.track_id === definition.id)
    return response !== undefined &&
      response.target_style === definition.targetStyle &&
      response.original.actual_condition === definition.versions[0].condition &&
      response.version_a.actual_condition === definition.versions[1].condition &&
      response.version_b.actual_condition === definition.versions[2].condition
  })
}
