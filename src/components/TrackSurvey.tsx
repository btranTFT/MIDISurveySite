import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Headphones, Music2, X } from 'lucide-react'
import { versionLabels, type Track, type VersionLabel } from '../data/tracks'
import { AudioPlayer } from './AudioPlayer'
import { AfterListening } from './AfterListening'
import { isTrackResponseComplete, withTrackResponseTime, type TrackResponse } from '../data/trackResponse'
import { VersionQuestionPanel } from './VersionQuestionPanel'

interface TrackSurveyProps {
  track: Track
  index: number
  total: number
  response: TrackResponse
  onChange: (response: TrackResponse) => void
  onBack: () => void
  onNext: (response: TrackResponse) => void
}

export function TrackSurvey({ track, index, total, response, onChange, onBack, onNext }: TrackSurveyProps) {
  const [active, setActive] = useState<VersionLabel | null>(null)
  const [artworkOpen, setArtworkOpen] = useState(false)
  const [artworkMissing, setArtworkMissing] = useState(false)
  const artworkButtonRef = useRef<HTMLButtonElement>(null)
  const artworkCloseRef = useRef<HTMLButtonElement>(null)
  const openedAtRef = useRef(performance.now())
  const complete = isTrackResponseComplete(response)

  const recordPlay = (key: 'original' | 'version_a' | 'version_b') => {
    const version = response[key]
    onChange({
      ...response,
      [key]: {
        ...version,
        play_count: version.play_count + 1,
        replay_count: Math.max(0, version.play_count),
      },
    })
  }

  useEffect(() => {
    if (!artworkOpen) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setArtworkOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    artworkCloseRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      artworkButtonRef.current?.focus()
    }
  }, [artworkOpen])

  const handleNext = () => {
    if (complete) onNext(withTrackResponseTime(response, (performance.now() - openedAtRef.current) / 1000))
  }

  return (
    <div className="track-page page-enter">
      <div className="section-eyebrow"><span className="eyebrow-dot" /> THE LISTENING SESSION <span className="eyebrow-divider">/</span> TRACK {String(index + 1).padStart(2, '0')}</div>
      <div className="track-heading">
        <button ref={artworkButtonRef} className="track-heading-art" type="button" style={{ backgroundColor: track.color }} aria-label={`View ${track.title} artwork full size`} title="View full-size artwork" onClick={() => setArtworkOpen(true)}>
          <img src={track.artwork} alt="" onError={(event) => { setArtworkMissing(true); event.currentTarget.style.display = 'none'; event.currentTarget.parentElement?.classList.add('artwork-missing') }} />
          <Music2 size={25} />
          <span className="artwork-fallback" role="status">Artwork unavailable</span>
        </button>
        <div><p className="overline">TRACK {index + 1} OF {total}</p><h1>{track.title}</h1><p className="track-target-style">Target console style: <strong>{track.targetStyle}</strong></p><p className="track-subtitle">Three versions. One favorite. Listen and tell us what you think.</p></div>
      </div>
      <div className="section-heading"><div><h2>Listen & compare</h2><p>Use the Original as a reference while comparing both versions.</p></div><div className="headphone-note"><Headphones size={15} /> HEADPHONES RECOMMENDED</div></div>
      <section className="original-reference-card version-card" aria-label="Original reference audio">
        <div className="version-heading"><div className="version-icon version-original"><Music2 size={18} /></div><div><h3>Original</h3><span>REFERENCE AUDIO</span></div><span className="version-number">01</span></div>
        <AudioPlayer label="Original" version={track.versions[0]} active={active === 'Original'} onActivate={() => setActive('Original')} onDeactivate={() => setActive((current) => current === 'Original' ? null : current)} onPlay={() => recordPlay('original')} />
      </section>
      <div className="comparison-heading"><h2>Compare versions</h2><span>Rate each version while the audio stays available above.</span></div>
      <div className="version-grid">
        {(['A', 'B'] as const).map((slot, index) => {
          const label = versionLabels[index + 1]
          const key = slot === 'A' ? 'version_a' : 'version_b'
          const evaluation = response[key]
          return <section className="version-card comparison-version-card" key={slot} aria-label={`${label} audio and questions`}>
            <div className="version-heading"><div className={`version-icon version-${slot.toLowerCase()}`}><Music2 size={18} /></div><div><h3>{label}</h3><span>LISTENING SAMPLE</span></div><span className="version-number">0{index + 2}</span></div>
            <AudioPlayer label={label} version={track.versions[index + 1]} active={active === label} onActivate={() => setActive(label)} onDeactivate={() => setActive((current) => current === label ? null : current)} onPlay={() => recordPlay(key)} />
            <VersionQuestionPanel slot={slot} values={evaluation} onChange={(values) => onChange({ ...response, [key]: values })} />
          </section>
        })}
      </div>
      <AfterListening response={response} onChange={onChange} />
      {!complete && <p className="completion-hint" id="completion-hint">Complete both sets of ratings and all questions in After listening to continue.</p>}
      <div className="page-actions"><button className="button button-ghost" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button-primary" type="button" onClick={handleNext} disabled={!complete} aria-describedby={!complete ? 'completion-hint' : undefined}>{index === total - 1 ? 'Final evaluation' : 'Next track'} <ArrowRight size={17} /></button></div>
      {artworkOpen && <div className="artwork-lightbox" onClick={() => setArtworkOpen(false)}>
        <div className="artwork-dialog" role="dialog" aria-modal="true" aria-label={`${track.title} artwork`} onClick={(event) => event.stopPropagation()}>
          <button ref={artworkCloseRef} className="artwork-close" type="button" aria-label="Close full-size artwork" onClick={() => setArtworkOpen(false)}><X size={21} /></button>
          {artworkMissing ? <p className="artwork-dialog-fallback">Artwork unavailable</p> : <img src={track.artwork} alt={`${track.title} artwork full size`} />}
        </div>
      </div>}
    </div>
  )
}