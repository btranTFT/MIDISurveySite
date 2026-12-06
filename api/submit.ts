import { createClient } from '@supabase/supabase-js'
import { getTrackMappingMismatches, submissionSchema } from './responseSchema.js'

const MAX_BODY_BYTES = 500_000
const TABLE_NAME = 'survey_responses'

interface ApiRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: unknown
}

interface ApiResponse {
  status: (code: number) => ApiResponse
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => ApiResponse
}

function sendError(response: ApiResponse, status: number, message: string) {
  return response.status(status).json({ success: false, message })
}

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function hasAllowedOrigin(request: ApiRequest) {
  const origin = headerValue(request.headers.origin)
  if (!origin) return true

  try {
    const originHost = new URL(origin).host
    const allowedHosts = [
      headerValue(request.headers.host),
      process.env.VERCEL_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
      'localhost:3000',
      '127.0.0.1:3000',
    ].filter((host): host is string => Boolean(host))
    return allowedHosts.includes(originHost)
  } catch {
    return false
  }
}

export default async function handler(request: ApiRequest, response: ApiResponse) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return sendError(response, 405, 'Method not allowed.')
  }

  if (!hasAllowedOrigin(request)) return sendError(response, 403, 'Request origin is not allowed.')
  if (!request.headers['content-type']?.includes('application/json')) return sendError(response, 415, 'Expected a JSON survey response.')

  const contentLength = Number(headerValue(request.headers['content-length']) ?? 0)
  const parsedBodyLength = JSON.stringify(request.body ?? null).length
  if (contentLength > MAX_BODY_BYTES || parsedBodyLength > MAX_BODY_BYTES) return sendError(response, 413, 'Survey response is too large.')

  const parsed = submissionSchema.safeParse(request.body)
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.map((part) => String(part)),
      code: issue.code,
      message: issue.message,
    }))
    console.warn('Survey submission validation failed:', issues)
    return response.status(400).json({
      success: false,
      message: 'Survey response is incomplete or invalid.',
      issues,
    })
  }

  const mismatchedTrackIds = getTrackMappingMismatches(parsed.data)
  if (mismatchedTrackIds.length > 0) {
    const details = { trackIds: mismatchedTrackIds, explanation: 'Track target styles or hidden condition assignments do not match the configured tracks.' }
    console.warn('Survey track mapping validation failed:', details)
    return response.status(400).json({ success: false, message: 'Track mapping is invalid.', ...details })
  }

  const supabaseUrl = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceRoleKey) {
    return sendError(response, 503, 'Survey storage is not configured. Your answers remain saved on this device.')
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error } = await supabase.from(TABLE_NAME).insert({
    participant_id: parsed.data.participant_id,
    started_at: parsed.data.started_at,
    submitted_at: parsed.data.submitted_at,
    eligibility: parsed.data.eligibility,
    background: parsed.data.background,
    tracks: parsed.data.tracks,
    final_evaluation: parsed.data.final_evaluation,
  })

  if (error?.code === '23505') {
    return response.status(200).json({ success: true, alreadySaved: true })
  }
  if (error) {
    console.error('Survey response insert failed:', error.code ?? 'unknown')
    return sendError(response, 502, 'We could not save your responses just now. Your answers are still saved on this device. Please retry.')
  }

  return response.status(201).json({ success: true, alreadySaved: false })
}
