import { tracks } from './tracks'
import { submittedTrackResponse, type TrackResponse } from './trackResponse'
import type { EligibilityAnswers, FinalEvaluationAnswers, ListenerBackgroundAnswers } from './participant'

export interface SubmissionPayloadInput {
  participant_id: string
  started_at: string
  eligibility: EligibilityAnswers
  background: ListenerBackgroundAnswers
  responses: Record<string, TrackResponse>
  final_evaluation: FinalEvaluationAnswers
  submitted_at: string
}

export function createSubmissionPayload(input: SubmissionPayloadInput) {
  return {
    participant_id: input.participant_id,
    started_at: input.started_at,
    eligibility: input.eligibility,
    background: input.background,
    tracks: tracks.map((track) => submittedTrackResponse(input.responses[track.id], input.responses[track.id].original.response_time)),
    final_evaluation: {
      ...input.final_evaluation,
      overall_style_convincing: input.final_evaluation.overall_style_convincing as number,
      musical_identity_preservation: input.final_evaluation.musical_identity_preservation as number,
      system_usefulness: input.final_evaluation.system_usefulness as number,
    },
    submitted_at: input.submitted_at,
  }
}
