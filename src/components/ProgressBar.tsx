interface ProgressBarProps {
  current: number
  total: number
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const percent = Math.round((current / total) * 100)
  return (
    <div className="survey-progress">
      <div className="progress-copy"><span>{current === 0 ? 'Not started' : 'Tracks completed'}</span><span>{percent}%</span></div>
      <div className="progress-track" role="progressbar" aria-label="Survey progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}