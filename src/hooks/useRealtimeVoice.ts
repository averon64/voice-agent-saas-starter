'use client'

import { useCallback, useEffect, useReducer, useRef } from 'react'
import { MAX_CALL_SECONDS } from '@/constants'
import {
  applyActivityEvent,
  applyTranscriptEvent,
  QUIET,
  transcriptForSaving,
  type Activity,
  type RealtimeEvent,
  type TranscriptEntry,
} from '@/lib/realtime-events'
import type { RealtimeSessionRequest } from '@/validations'

export type CallStatus = 'idle' | 'connecting' | 'active' | 'ended' | 'error'

type State = {
  status: CallStatus
  error: string | null
  transcript: TranscriptEntry[]
  activity: Activity
  muted: boolean
}

type Action =
  | { type: 'connecting' }
  | { type: 'connected' }
  | { type: 'event'; event: RealtimeEvent }
  | { type: 'ended' }
  | { type: 'failed'; error: string }
  | { type: 'muted'; muted: boolean }

const initialState: State = { status: 'idle', error: null, transcript: [], activity: QUIET, muted: false }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'connecting':
      return { ...initialState, status: 'connecting' }
    case 'connected':
      return { ...state, status: 'active' }
    case 'event': {
      const transcript = applyTranscriptEvent(state.transcript, action.event)
      const activity = applyActivityEvent(state.activity, action.event)
      return transcript === state.transcript && activity === state.activity ? state : { ...state, transcript, activity }
    }
    case 'ended':
      return { ...state, status: 'ended', activity: QUIET, muted: false }
    case 'failed':
      return { ...state, status: 'error', error: action.error, activity: QUIET, muted: false }
    case 'muted':
      return { ...state, muted: action.muted }
  }
}

type Session = { clientSecret: string; callsUrl: string; conversationId: string; greeting: string }

type Connection = {
  pc: RTCPeerConnection
  dc: RTCDataChannel
  mic: MediaStream
  audio: HTMLAudioElement
  conversationId: string
  timer: number
}

const messageOf = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback)

function micErrorMessage(error: unknown) {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError') return 'Microphone access is blocked. Allow it for this site in your browser, then try again.'
  if (name === 'NotFoundError') return 'No microphone was found. Connect one and try again.'
  return "Couldn't use your microphone."
}

const postJson = (url: string, body: unknown, keepalive = false) =>
  fetch(url, { method: 'POST', keepalive, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

const saveConversation = (conversationId: string, status: 'completed' | 'failed', transcript: TranscriptEntry[], keepalive = false) =>
  postJson('/api/conversations', { conversationId, status, transcript: transcriptForSaving(transcript) }, keepalive).catch(() => {})

/** Passes a function call from the model to the server, then sends the result back so the agent can reply. */
async function runToolCall(dc: RTCDataChannel, conversationId: string, event: RealtimeEvent) {
  let output: unknown
  try {
    const response = await postJson('/api/realtime/tools', { conversationId, name: event.name, arguments: event.arguments })
    const body = await response.json().catch(() => ({}))
    output = response.ok ? body.output : { ok: false, error: body.error ?? 'The function failed.' }
  } catch {
    output = { ok: false, error: 'The server could not be reached.' }
  }
  if (dc.readyState !== 'open') return
  dc.send(
    JSON.stringify({
      type: 'conversation.item.create',
      item: { type: 'function_call_output', call_id: event.call_id, output: JSON.stringify(output) },
    }),
  )
  dc.send(JSON.stringify({ type: 'response.create' }))
}

/**
 * A voice call with an agent over WebRTC, directly between the browser and the OpenAI Realtime
 * API. The server only hands out a short-lived client secret, runs the agent's functions and
 * stores the transcript. `request` is { agentId } for a dashboard test call, or
 * { businessId, token } for the website widget.
 */
export function useRealtimeVoice(request: RealtimeSessionRequest) {
  const requestBody = JSON.stringify(request)
  const [state, dispatch] = useReducer(reducer, initialState)
  const connection = useRef<Connection | null>(null)
  // Bumped on every start and stop, so a call that is still connecting knows it was cancelled.
  const attempt = useRef(0)
  const transcript = useRef<TranscriptEntry[]>([])

  useEffect(() => {
    transcript.current = state.transcript
  }, [state.transcript])

  const hangUp = useCallback((status: 'completed' | 'failed', keepalive = false) => {
    const current = connection.current
    if (!current) return
    connection.current = null
    window.clearTimeout(current.timer)
    current.dc.close()
    current.pc.close()
    current.mic.getTracks().forEach((track) => track.stop())
    current.audio.srcObject = null
    saveConversation(current.conversationId, status, transcript.current, keepalive)
  }, [])

  const stop = useCallback(() => {
    attempt.current += 1
    hangUp('completed')
    dispatch({ type: 'ended' })
  }, [hangUp])

  const start = useCallback(async () => {
    if (connection.current) return
    const id = ++attempt.current
    const cancelled = () => attempt.current !== id
    const fail = (error: string) => {
      if (cancelled()) return
      hangUp('failed')
      dispatch({ type: 'failed', error })
    }
    dispatch({ type: 'connecting' })

    let session: Session
    try {
      const response = await fetch('/api/realtime/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error ?? "Couldn't start the call.")
      session = body
    } catch (error) {
      return fail(messageOf(error, "Couldn't start the call."))
    }

    let mic: MediaStream
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (error) {
      saveConversation(session.conversationId, 'failed', [])
      return fail(micErrorMessage(error))
    }
    if (cancelled()) {
      mic.getTracks().forEach((track) => track.stop())
      saveConversation(session.conversationId, 'completed', [])
      return
    }

    const pc = new RTCPeerConnection()
    const audio = new Audio()
    audio.autoplay = true
    pc.ontrack = (event) => {
      audio.srcObject = event.streams[0]
    }
    for (const track of mic.getTracks()) pc.addTrack(track, mic)
    const dc = pc.createDataChannel('oai-events')
    connection.current = {
      pc,
      dc,
      mic,
      audio,
      conversationId: session.conversationId,
      timer: window.setTimeout(stop, MAX_CALL_SECONDS * 1000),
    }

    dc.addEventListener('open', () => {
      dispatch({ type: 'connected' })
      dc.send(
        JSON.stringify({
          type: 'response.create',
          response: { instructions: `Start the call by saying exactly: "${session.greeting}"` },
        }),
      )
    })
    dc.addEventListener('message', (message) => {
      let event: RealtimeEvent
      try {
        event = JSON.parse(message.data)
      } catch {
        return
      }
      dispatch({ type: 'event', event })
      if (event.type === 'response.function_call_arguments.done') void runToolCall(dc, session.conversationId, event)
      if (event.type === 'error') console.warn('Realtime API error:', event.error)
    })
    // OpenAI closing the session (for example at its time limit) ends the call.
    dc.addEventListener('close', () => {
      if (connection.current?.dc !== dc) return
      hangUp('completed')
      dispatch({ type: 'ended' })
    })
    pc.addEventListener('connectionstatechange', () => {
      if (pc.connectionState === 'failed' && connection.current?.pc === pc) {
        fail('The call dropped. Check your connection and try again.')
      }
    })

    try {
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)
      const response = await fetch(session.callsUrl, {
        method: 'POST',
        body: offer.sdp,
        headers: { Authorization: `Bearer ${session.clientSecret}`, 'Content-Type': 'application/sdp' },
      })
      if (!response.ok) {
        const detail = await response
          .json()
          .then((body) => body?.error?.message)
          .catch(() => null)
        throw new Error(detail ? `OpenAI refused the call: ${detail}` : `OpenAI refused the call (status ${response.status}).`)
      }
      const answer = await response.text()
      if (connection.current?.pc !== pc) return
      await pc.setRemoteDescription({ type: 'answer', sdp: answer })
    } catch (error) {
      fail(messageOf(error, "Couldn't connect the call."))
    }
  }, [requestBody, hangUp, stop])

  const toggleMute = useCallback(() => {
    const current = connection.current
    if (!current) return
    const tracks = current.mic.getAudioTracks()
    const muted = tracks.every((track) => track.enabled)
    tracks.forEach((track) => {
      track.enabled = !muted
    })
    dispatch({ type: 'muted', muted })
  }, [])

  // Hang up if the component goes away or the page is closed mid-call.
  const abandon = useCallback(
    (keepalive: boolean) => {
      attempt.current += 1
      hangUp('completed', keepalive)
    },
    [hangUp],
  )
  useEffect(() => {
    const onPageHide = () => abandon(true)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      abandon(false)
    }
  }, [abandon])

  return { ...state, start, stop, toggleMute }
}
