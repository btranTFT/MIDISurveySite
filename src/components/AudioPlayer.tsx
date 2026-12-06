import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2 } from 'lucide-react'
import type { TrackVersion, VersionLabel } from '../data/tracks'

interface AudioPlayerProps {
  label: VersionLabel
  version: TrackVersion
  active: boolean
  onActivate: () => void
  onDeactivate: () => void
  onPlay: () => void
}

const PLACEHOLDER_DURATION = 8

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds || 0))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`
}

export function AudioPlayer({ label, version, active, onActivate, onDeactivate, onPlay }: AudioPlayerProps) {
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(PLACEHOLDER_DURATION)
  const [error, setError] = useState('')
  const audioRef = useRef<HTMLAudioElement>(null)
  const elapsedRef = useRef(0)
  const lastMediaTimeRef = useRef(0)
  const onDeactivateRef = useRef(onDeactivate)
  const onPlayRef = useRef(onPlay)
  onDeactivateRef.current = onDeactivate
  onPlayRef.current = onPlay

  useEffect(() => {
    if (!active) {
      audioRef.current?.pause()
      return
    }

    setError('')
    if (version.audioSrc) {
      const audio = audioRef.current
      let cancelled = false
      if (audio) {
        lastMediaTimeRef.current = audio.currentTime
        void audio.play().then(() => {
          if (!cancelled) onPlayRef.current()
        }).catch(() => {
          if (!cancelled) {
            setError('Audio file unavailable. Please try again later.')
            onDeactivateRef.current()
          }
        })
      }
      return () => { cancelled = true; audio?.pause() }
    }

    let context: AudioContext
    try {
      context = new AudioContext()
    } catch {
      setError('Audio file unavailable. Please try again later.')
      onDeactivateRef.current()
      return
    }
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = version.frequency
    gain.gain.value = 0.18
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    const startingElapsed = elapsedRef.current
    oscillator.stop(context.currentTime + PLACEHOLDER_DURATION - startingElapsed)
    oscillator.onended = () => {
      elapsedRef.current = PLACEHOLDER_DURATION
      setElapsed(PLACEHOLDER_DURATION)
      onDeactivateRef.current()
    }
    let cancelled = false
    void context.resume().then(() => {
      if (!cancelled) onPlayRef.current()
    }).catch(() => {
      if (!cancelled) {
        setError('Audio file unavailable. Please try again later.')
        onDeactivateRef.current()
      }
    })
    const startedAt = context.currentTime
    let frame = 0
    const tick = () => {
      const next = Math.min(PLACEHOLDER_DURATION, startingElapsed + context.currentTime - startedAt)
      elapsedRef.current = next
      setElapsed(next)
      if (next >= PLACEHOLDER_DURATION) onDeactivateRef.current()
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      oscillator.onended = null
      oscillator.stop()
      void context.close()
    }
  }, [active, version])

  const toggle = () => {
    if (active) onDeactivate()
    else {
      if (elapsedRef.current >= duration) {
        elapsedRef.current = 0
        setElapsed(0)
        if (audioRef.current) audioRef.current.currentTime = 0
      }
      onActivate()
    }
  }

  return (
    <div className="player">
      {version.audioSrc && <audio ref={audioRef} src={version.audioSrc} preload="metadata" onLoadedMetadata={(event) => { const loadedDuration = event.currentTarget.duration; if (Number.isFinite(loadedDuration)) setDuration(loadedDuration) }} onPlay={(event) => { lastMediaTimeRef.current = event.currentTarget.currentTime }} onSeeking={(event) => { lastMediaTimeRef.current = event.currentTarget.currentTime }} onSeeked={(event) => { lastMediaTimeRef.current = event.currentTarget.currentTime }} onTimeUpdate={(event) => {
        const audio = event.currentTarget
        const currentTime = audio.currentTime
        lastMediaTimeRef.current = currentTime
        elapsedRef.current = currentTime
        setElapsed(currentTime)
      }} onEnded={(event) => { elapsedRef.current = event.currentTarget.duration; setElapsed(event.currentTarget.duration); onDeactivate() }} onError={() => { setError('Audio file unavailable. Please try again later.'); onDeactivate() }} />}
      <button className="play-button" type="button" onClick={toggle} aria-label={`${active ? 'Pause' : 'Play'} ${label}`} title={`${active ? 'Pause' : 'Play'} ${label}`}>
        {active ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
      </button>
      <div className="player-timeline">
        <input className="audio-seek" type="range" min="0" max={duration} step="0.1" value={Math.min(elapsed, duration)} disabled={!version.audioSrc || !Number.isFinite(duration) || duration <= 0} aria-label={`Seek ${label}`} aria-valuetext={`${formatTime(elapsed)} of ${formatTime(duration)}`} onChange={(event) => {
          const nextTime = Number(event.currentTarget.value)
          if (audioRef.current) {
            audioRef.current.currentTime = nextTime
            lastMediaTimeRef.current = nextTime
          }
          elapsedRef.current = nextTime
          setElapsed(nextTime)
        }} />
        <div className="player-times"><span>{formatTime(elapsed)}</span><span>{formatTime(duration)}</span></div>
      </div>
      <Volume2 className="volume-icon" size={17} aria-hidden="true" />
      {error && <span className="audio-error" role="alert">{error}</span>}
    </div>
  )
}