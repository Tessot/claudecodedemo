function fmt(n, digits = 2) {
  return n === null || n === undefined || Number.isNaN(Number(n))
    ? '—'
    : Number(n).toFixed(digits)
}

export default function AnomalyTable({ anomalies = [] }) {
  // Sort most-recent-first without mutating the prop.
  const rows = [...anomalies].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  )

  return (
    <div className="overflow-hidden rounded-lg border border-slate-800">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-800/60 text-left text-slate-300">
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold text-right">Rate (%)</th>
            <th className="px-4 py-3 font-semibold text-right">Rolling Mean</th>
            <th className="px-4 py-3 font-semibold text-right">Deviation (σ)</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="px-4 py-6 text-center text-slate-400"
              >
                No anomalies in the current window — rates are tracking
                normally.
              </td>
            </tr>
          ) : (
            rows.map((a, i) => {
              const dev = Number(a.deviation)
              const devClass =
                dev > 0 ? 'text-rose-400' : dev < 0 ? 'text-sky-400' : 'text-slate-300'
              return (
                <tr
                  key={`${a.date}-${i}`}
                  className={`${
                    i % 2 === 0 ? 'bg-slate-900/40' : 'bg-slate-900/10'
                  } hover:bg-slate-800/50`}
                >
                  <td className="px-4 py-3 text-slate-200">{a.date}</td>
                  <td className="px-4 py-3 text-right text-slate-100">
                    {fmt(a.value)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-300">
                    {fmt(a.rolling_mean)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${devClass}`}
                  >
                    {dev > 0 ? '+' : ''}
                    {fmt(a.deviation)}
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
