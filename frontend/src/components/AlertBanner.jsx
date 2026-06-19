export default function AlertBanner({ anomalies = [] }) {
  if (anomalies.length > 0) {
    const latest = anomalies[anomalies.length - 1]
    const value = Number(latest.value).toFixed(2)
    const deviation = Number(latest.deviation).toFixed(2)
    return (
      <div
        role="alert"
        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-amber-200"
      >
        <span className="font-semibold">
          {'⚠'} {anomalies.length}{' '}
          {anomalies.length === 1 ? 'anomaly' : 'anomalies'} detected
        </span>{' '}
        &mdash; most recent: {latest.date} ({value}%, {deviation}
        {'σ'})
      </div>
    )
  }

  return (
    <div
      role="status"
      className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-emerald-200"
    >
      <span className="font-semibold">{'✓'} All clear</span> &mdash; No
      anomalies detected in the current window.
    </div>
  )
}
