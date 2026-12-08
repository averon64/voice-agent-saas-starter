// Turns OpenAI Realtime server events into a call transcript and speaking indicators.
// Kept free of imports so it can be tested on its own.

export type TranscriptRole = 'user' | 'assistant'

export type TranscriptEntry = { id: string; role: TranscriptRole; text: string; done: boolean }

export type RealtimeEvent = { type: string; [key: string]: unknown }

export type Activity = { userSpeaking: boolean; agentSpeaking: boolean }

export const QUIET: Activity = { userSpeaking: false, agentSpeaking: false }

const text = (value: unknown) => (typeof value === 'string' ? value : '')

function update(
  entries: TranscriptEntry[],
  id: string,
  role: TranscriptRole,
  change: (entry: TranscriptEntry) => TranscriptEntry,
) {
  if (!id) return entries
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return [...entries, change({ id, role, text: '', done: false })]
  const next = entries.slice()
  next[index] = change(entries[index])
  return next
}

/** Applies one server event to the transcript, returning the same array if the event doesn't change it. */
export function applyTranscriptEvent(entries: TranscriptEntry[], event: RealtimeEvent): TranscriptEntry[] {
  switch (event.type) {
    // Items are announced in conversation order. Adding them here keeps the caller's lines in the
    // right place even though their transcription finishes after the agent has started replying.
    case 'conversation.item.added':
    case 'conversation.item.created': {
      const item = event.item as { id?: unknown; type?: unknown; role?: unknown } | undefined
      if (item?.type !== 'message' || typeof item.id !== 'string') return entries
      if (item.role !== 'user' && item.role !== 'assistant') return entries
      if (entries.some((entry) => entry.id === item.id)) return entries
      return [...entries, { id: item.id, role: item.role, text: '', done: false }]
    }
    case 'conversation.item.input_audio_transcription.delta':
      return update(entries, text(event.item_id), 'user', (e) => ({ ...e, text: e.text + text(event.delta) }))
    case 'conversation.item.input_audio_transcription.completed':
      return update(entries, text(event.item_id), 'user', (e) => ({ ...e, text: text(event.transcript).trim() || e.text, done: true }))
    case 'conversation.item.input_audio_transcription.failed':
      return update(entries, text(event.item_id), 'user', (e) => ({ ...e, done: true }))
    case 'response.output_audio_transcript.delta':
      return update(entries, text(event.item_id), 'assistant', (e) => ({ ...e, text: e.text + text(event.delta) }))
    case 'response.output_audio_transcript.done':
      return update(entries, text(event.item_id), 'assistant', (e) => ({ ...e, text: text(event.transcript) || e.text, done: true }))
    default:
      return entries
  }
}

/** Tracks who is speaking, from voice activity and audio playback events. */
export function applyActivityEvent(activity: Activity, event: RealtimeEvent): Activity {
  switch (event.type) {
    case 'input_audio_buffer.speech_started':
      return { ...activity, userSpeaking: true }
    case 'input_audio_buffer.speech_stopped':
      return { ...activity, userSpeaking: false }
    case 'output_audio_buffer.started':
      return { ...activity, agentSpeaking: true }
    case 'output_audio_buffer.stopped':
    case 'output_audio_buffer.cleared':
      return { ...activity, agentSpeaking: false }
    default:
      return activity
  }
}

/** The non-empty lines of a transcript, in the shape stored in conversations.transcript. */
export function transcriptForSaving(entries: TranscriptEntry[]) {
  return entries.filter((entry) => entry.text.trim()).map(({ role, text }) => ({ role, text: text.trim() }))
}
