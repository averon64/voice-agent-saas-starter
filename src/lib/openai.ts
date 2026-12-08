import 'server-only'

const DEFAULT_REALTIME_MODEL = 'gpt-realtime'

/** OPENAI_BASE_URL is optional: it points the app at a proxy or a test server instead of OpenAI. */
const baseUrl = () => (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '')

export const isOpenAiConfigured = () => Boolean(process.env.OPENAI_API_KEY)

export const realtimeModel = () => process.env.OPENAI_REALTIME_MODEL || DEFAULT_REALTIME_MODEL

/** Where the browser sends its WebRTC offer, authenticated with the client secret. */
export const realtimeCallsUrl = () => `${baseUrl()}/realtime/calls`

type RealtimeSessionSettings = {
  instructions: string
  voice: string
  /** ISO-639-1 code, such as "en"; improves transcription of what the caller says. */
  language: string
  tools: readonly object[]
}

type ClientSecretResult = { ok: true; value: string; expiresAt: number } | { ok: false; error: string }

/**
 * Creates a short-lived client secret for one Realtime session. The browser uses it to connect to
 * OpenAI directly, without ever seeing the API key, and the session settings are fixed into it.
 */
export async function createRealtimeClientSecret(settings: RealtimeSessionSettings): Promise<ClientSecretResult> {
  try {
    const response = await fetch(`${baseUrl()}/realtime/client_secrets`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: realtimeModel(),
          instructions: settings.instructions,
          audio: {
            input: { transcription: { model: 'gpt-4o-mini-transcribe', language: settings.language } },
            output: { voice: settings.voice },
          },
          tools: settings.tools,
          tool_choice: 'auto',
        },
      }),
    })
    const body = await response.json().catch(() => null)
    if (!response.ok || typeof body?.value !== 'string') {
      return { ok: false, error: body?.error?.message ?? `OpenAI returned status ${response.status}.` }
    }
    return { ok: true, value: body.value, expiresAt: body.expires_at }
  } catch {
    return { ok: false, error: "Couldn't reach OpenAI. Check your connection and try again." }
  }
}
