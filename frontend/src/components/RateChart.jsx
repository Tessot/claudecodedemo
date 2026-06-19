import Plotly from 'plotly.js-dist-min'
import createPlotlyComponent from 'react-plotly.js/factory'

const Plot = createPlotlyComponent(Plotly)

export default function RateChart({ series = [], anomalies = [] }) {
  const dates = series.map((d) => d.date)

  const rateTrace = {
    x: dates,
    y: series.map((d) => d.value),
    type: 'scatter',
    mode: 'lines',
    name: 'Federal Funds Rate',
    line: { color: '#38bdf8', width: 2 },
    hovertemplate: '%{y:.2f}%<extra>Rate</extra>',
  }

  const meanTrace = {
    x: dates,
    y: series.map((d) => d.rolling_mean),
    type: 'scatter',
    mode: 'lines',
    name: '12-mo Rolling Mean',
    line: { color: '#a78bfa', width: 2, dash: 'dash' },
    hovertemplate: '%{y:.2f}%<extra>Rolling Mean</extra>',
  }

  // Upper bound (drawn first so the lower trace can fill 'tonexty' down to it).
  const upperTrace = {
    x: dates,
    y: series.map((d) => d.upper),
    type: 'scatter',
    mode: 'lines',
    name: '+2σ',
    line: { color: 'rgba(148, 163, 184, 0.35)', width: 1 },
    hoverinfo: 'skip',
    showlegend: false,
  }

  const lowerTrace = {
    x: dates,
    y: series.map((d) => d.lower),
    type: 'scatter',
    mode: 'lines',
    name: '±2σ band',
    line: { color: 'rgba(148, 163, 184, 0.35)', width: 1 },
    fill: 'tonexty',
    fillcolor: 'rgba(148, 163, 184, 0.12)',
    hoverinfo: 'skip',
  }

  const anomalyTrace = {
    x: anomalies.map((a) => a.date),
    y: anomalies.map((a) => a.value),
    type: 'scatter',
    mode: 'markers',
    name: 'Anomaly',
    marker: {
      color: '#f43f5e',
      symbol: 'diamond',
      size: 12,
      line: { color: '#fecdd3', width: 1.5 },
    },
    hovertemplate: 'Anomaly: %{y:.2f}%<extra></extra>',
  }

  const layout = {
    title: {
      text: 'Federal Funds Rate — Anomaly Detection',
      font: { color: '#e2e8f0', size: 18 },
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: { color: '#cbd5e1' },
    hovermode: 'x unified',
    margin: { l: 50, r: 20, t: 50, b: 40 },
    legend: {
      orientation: 'h',
      y: -0.18,
      font: { color: '#cbd5e1' },
    },
    xaxis: {
      gridcolor: 'rgba(148, 163, 184, 0.15)',
      zerolinecolor: 'rgba(148, 163, 184, 0.25)',
      color: '#94a3b8',
    },
    yaxis: {
      title: { text: 'Rate (%)' },
      gridcolor: 'rgba(148, 163, 184, 0.15)',
      zerolinecolor: 'rgba(148, 163, 184, 0.25)',
      color: '#94a3b8',
      ticksuffix: '%',
    },
  }

  return (
    <Plot
      data={[upperTrace, lowerTrace, meanTrace, rateTrace, anomalyTrace]}
      layout={layout}
      config={{ responsive: true, displayModeBar: false }}
      useResizeHandler
      style={{ width: '100%', height: '480px' }}
    />
  )
}
