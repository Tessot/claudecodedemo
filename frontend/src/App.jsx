import { useEffect, useState } from 'react'
import AlertBanner from './components/AlertBanner'
import RateChart from './components/RateChart'
import AnomalyTable from './components/AnomalyTable'

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch('/api/anomalies')
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`)
        }
        const json = await res.json()
        if (!cancelled) {
          setData(json)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load anomaly data.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const series = data?.series ?? []
  const anomalies = data?.anomalies ?? []
  const meta = data?.meta

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Interest-Rate Anomaly Dashboard
          </h1>
          {meta && (
            <p className="mt-1 text-sm text-slate-400">
              Series{' '}
              <span className="font-medium text-slate-300">
                {meta.series_id}
              </span>{' '}
              · {meta.count} points · {meta.anomaly_count} anomalies · last
              updated {meta.last_updated}
            </p>
          )}
        </header>

        {loading && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/40 px-4 py-6 text-slate-300">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-sky-400" />
            Loading anomaly data…
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-4 text-rose-200"
          >
            <p className="font-semibold">Unable to load data</p>
            <p className="mt-1 text-sm text-rose-300/80">
              {error} — confirm the backend is running on{' '}
              <code className="rounded bg-slate-800 px-1 py-0.5">
                127.0.0.1:5001
              </code>
              .
            </p>
          </div>
        )}

        {!loading && !error && data && (
          <div className="space-y-6">
            <AlertBanner anomalies={anomalies} />
            <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <RateChart series={series} anomalies={anomalies} />
            </section>
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-200">
                Detected Anomalies
              </h2>
              <AnomalyTable anomalies={anomalies} />
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
