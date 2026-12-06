import assert from 'node:assert/strict'
import test from 'node:test'
import { createSubmissionPayload } from '../src/data/submissionPayload.js'
import { createEmptyTrackResponse } from '../src/data/trackResponse.js'
import { tracks } from '../src/data/tracks.js'
import submitHandler from './submit.js'
import { getTrackMappingMismatches, submissionSchema, validateTrackMappings } from './responseSchema.js'

function makeResponse() {
	return {
		statusCode: 0,
		body: undefined as unknown,
		headers: {} as Record<string, string>,
		status(code: number) {
			this.statusCode = code
			return this
		},
		setHeader(name: string, value: string) {
			this.headers[name] = value
		},
		json(body: unknown) {
			this.body = body
			return this
		},
	}
}

function makeFinalSubmission() {
	const responses = Object.fromEntries(tracks.map((track) => {
		const response = createEmptyTrackResponse(track)
		for (const version of [response.version_a, response.version_b]) {
			version.style_match_rating = 75
			version.audio_quality_rating = 80
			version.melody_preservation_rating = 65
			version.rhythm_preservation_rating = 70
			version.replay_count = 1
			version.response_time = 95.25
		}
		response.original.replay_count = 2
		response.original.response_time = 95.25
		response.preferred_version = 'A'
		response.style_match_choice = 'B'
		response.artifact_flags = ['Glitches or clicks']
		response.comment = 'Track-level comment'
		return [track.id, response]
	}))

	return createSubmissionPayload({
		participant_id: 'anonymous-test-participant-001',
		started_at: '2026-01-01T10:00:00.000Z',
		eligibility: {
			age_18_or_older: 'Yes',
			voluntary_agreement: 'I agree',
			hearing_status: 'Yes',
			headphones_or_earphones: 'Yes',
		},
		background: {
			video_game_music_familiarity: 'Very familiar',
			formal_musical_training: '1–3 years',
			target_console_style_familiarity: 'Moderately familiar',
			device_type: 'Other',
			other_device: 'Studio monitors',
		},
		responses,
		final_evaluation: {
			overall_style_convincing: 0,
			musical_identity_preservation: 55,
			system_usefulness: 90,
			most_influential_factor: 'Audio quality',
			rating_confidence: 'Very confident',
			strongest_aspect: 'Good separation',
			suggested_improvement: 'More instrument options',
		},
		submitted_at: '2026-01-01T10:30:00.000Z',
	})
}

test('the frontend final submission payload matches the API schema', () => {
	const payload = makeFinalSubmission()
	const parsed = submissionSchema.safeParse(payload)

	if (!parsed.success) throw parsed.error
	assert.equal(payload.tracks.length, 10)
	assert.equal(validateTrackMappings(parsed.data), true)
	assert.deepEqual(getTrackMappingMismatches(parsed.data), [])
	assert.equal(payload.participant_id, 'anonymous-test-participant-001')
	assert.equal(payload.started_at, '2026-01-01T10:00:00.000Z')
	assert.equal(payload.submitted_at, '2026-01-01T10:30:00.000Z')
	assert.equal(payload.eligibility.age_18_or_older, 'Yes')
	assert.equal(payload.background.formal_musical_training, '1–3 years')
	assert.equal(payload.background.other_device, 'Studio monitors')
	assert.equal(payload.tracks[0].target_style, tracks[0].targetStyle)
	assert.equal(payload.tracks[0].version_a.actual_condition, tracks[0].versions[1].condition)
	assert.equal(payload.tracks[0].version_b.actual_condition, tracks[0].versions[2].condition)
	assert.equal(payload.tracks[0].original.replay_count, 2)
	assert.equal(payload.tracks[0].original.response_time, 95.25)
	assert.equal(payload.tracks[0].version_a.response_time, 95.25)
	assert.equal(payload.tracks[0].version_a.style_match_rating, 75)
	assert.equal(payload.tracks[0].version_b.rhythm_preservation_rating, 70)
	assert.equal(payload.tracks[0].preferred_version, 'A')
	assert.equal(payload.tracks[0].style_match_choice, 'B')
	assert.deepEqual(payload.tracks[0].artifact_flags, ['Glitches or clicks'])
	assert.equal(payload.tracks[0].comment, 'Track-level comment')
	assert.equal(payload.final_evaluation.rating_confidence, 'Very confident')
})

test('the API rejects the previous familiarity wording for final confidence', () => {
	const payload = makeFinalSubmission()
	payload.final_evaluation.rating_confidence = 'Very familiar'

	const parsed = submissionSchema.safeParse(payload)
	assert.equal(parsed.success, false)
	if (!parsed.success) assert.deepEqual(parsed.error.issues[0].path, ['final_evaluation', 'rating_confidence'])
})

test('the API rejects condition metadata that does not match the fixed track mapping', () => {
	const payload = makeFinalSubmission()
	payload.tracks[0].version_a.actual_condition = payload.tracks[0].version_b.actual_condition

	const parsed = submissionSchema.safeParse(payload)
	if (!parsed.success) throw parsed.error
	assert.equal(validateTrackMappings(parsed.data), false)
	assert.deepEqual(getTrackMappingMismatches(parsed.data), ['track01'])
})

test('Version A and Version B rating keys are required exactly as defined', () => {
	const payload = makeFinalSubmission()
	const versionA = payload.tracks[0].version_a as unknown as Record<string, unknown>
	delete versionA.style_match_rating
	versionA.styleMatch = 75

	const parsed = submissionSchema.safeParse(payload)
	assert.equal(parsed.success, false)
	if (!parsed.success) assert.deepEqual(parsed.error.issues[0].path, ['tracks', 0, 'version_a', 'style_match_rating'])
})

test('invalid submissions return and log only safe validation issue details', async () => {
	const payload = makeFinalSubmission()
	payload.final_evaluation.rating_confidence = 'Very familiar'
	const response = makeResponse()
	const warnings: unknown[][] = []
	const originalWarn = console.warn
	console.warn = (...details: unknown[]) => warnings.push(details)

	try {
		await submitHandler({ method: 'POST', headers: { 'content-type': 'application/json' }, body: payload }, response)
	} finally {
		console.warn = originalWarn
	}

	assert.equal(response.statusCode, 400)
	const body = response.body as { success: boolean; issues: { path: string[]; code: string; message: string }[] }
	assert.equal(body.success, false)
	assert.equal(body.issues[0].path.join('.'), 'final_evaluation.rating_confidence')
	assert.ok(body.issues[0].code)
	assert.ok(body.issues[0].message)
	assert.equal(Object.keys(body.issues[0]).sort().join(','), 'code,message,path')
	assert.equal(JSON.stringify(warnings).includes(payload.participant_id), false)
})

test('track mapping failures return affected IDs with a safe explanation', async () => {
	const payload = makeFinalSubmission()
	payload.tracks[0].version_a.actual_condition = payload.tracks[0].version_b.actual_condition
	const response = makeResponse()

	await submitHandler({ method: 'POST', headers: { 'content-type': 'application/json' }, body: payload }, response)

	assert.equal(response.statusCode, 400)
	assert.deepEqual((response.body as { trackIds: string[] }).trackIds, ['track01'])
	assert.ok((response.body as { explanation: string }).explanation.length > 0)
	assert.equal(JSON.stringify(response.body).includes(payload.participant_id), false)
})
