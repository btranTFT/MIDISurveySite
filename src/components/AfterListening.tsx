import { artifactOptions, type TrackResponse, type VersionChoice } from '../data/trackResponse'

interface AfterListeningProps {
  response: TrackResponse
  onChange: (response: TrackResponse) => void
}

function ChoiceOptions({ name, value, onChange }: { name: string; value: VersionChoice; onChange: (value: VersionChoice) => void }) {
  return <div className="preference-options">
    {([['A', 'Version A'], ['B', 'Version B'], ['none', 'No preference']] as const).map(([choice, label]) => (
      <label className={`preference-option ${value === choice ? 'selected' : ''}`} key={choice}>
        <input type="radio" name={name} value={choice} checked={value === choice} onChange={() => onChange(choice)} />
        <span className="radio-indicator" />{label}
      </label>
    ))}
  </div>
}

export function AfterListening({ response, onChange }: AfterListeningProps) {
  const updateArtifacts = (artifact: string, checked: boolean) => {
    const artifactFlags = artifact === 'No'
      ? checked ? ['No'] : []
      : checked
        ? [...response.artifact_flags.filter((item) => item !== 'No'), artifact]
        : response.artifact_flags.filter((item) => item !== artifact)
    onChange({ ...response, artifact_flags: artifactFlags, artifact_comment: artifact === 'Other' && !checked || artifact === 'No' && checked ? '' : response.artifact_comment })
  }

  return (
    <section className="after-listening" aria-labelledby={`after-listening-${response.track_id}`}>
      <div className="after-listening-heading"><div><p className="overline">ONE SHARED SET OF QUESTIONS</p><h2 id={`after-listening-${response.track_id}`}>After listening</h2></div><span className="prestudy-required">REQUIRED</span></div>

      <fieldset className="shared-question">
        <legend>Which version would you choose for a game using this target style?<span className="metric-required">REQUIRED</span></legend>
        <ChoiceOptions name={`preferred-version-${response.track_id}`} value={response.preferred_version} onChange={(preferred_version) => onChange({ ...response, preferred_version })} />
      </fieldset>

      <fieldset className="shared-question">
        <legend>Which version best matched the target console style?<span className="metric-required">REQUIRED</span></legend>
        <ChoiceOptions name={`style-match-choice-${response.track_id}`} value={response.style_match_choice} onChange={(style_match_choice) => onChange({ ...response, style_match_choice })} />
      </fieldset>

      <fieldset className="shared-question">
        <legend>Did you notice any unwanted artifacts?<span className="metric-required">SELECT AT LEAST 1</span></legend>
        <div className="factor-options artifact-options">
          {artifactOptions.map((artifact) => {
            const checked = response.artifact_flags.includes(artifact)
            return <label className={`factor-option ${checked ? 'selected' : ''}`} key={artifact}>
              <input type="checkbox" checked={checked} onChange={(event) => updateArtifacts(artifact, event.currentTarget.checked)} />
              <span className="checkbox-indicator" />{artifact}
            </label>
          })}
        </div>
        {response.artifact_flags.includes('Other') && <label className="other-artifact-field" htmlFor={`artifact-comment-${response.track_id}`}>Please describe the artifact.<input id={`artifact-comment-${response.track_id}`} type="text" value={response.artifact_comment} onChange={(event) => onChange({ ...response, artifact_comment: event.currentTarget.value })} /></label>}
      </fieldset>

      <label className="comment-label track-comment-label" htmlFor={`track-comment-${response.track_id}`}>Comment <span>OPTIONAL</span></label>
      <textarea id={`track-comment-${response.track_id}`} rows={3} value={response.comment} onChange={(event) => onChange({ ...response, comment: event.currentTarget.value })} />
    </section>
  )
}