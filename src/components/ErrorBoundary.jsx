import React from 'react'

// Class component because hooks can't catch render errors. Wraps the root
// tree in main.jsx so a thrown error becomes a recoverable card instead of
// a white screen. The prior session shipped two black-screen crashes
// (hook-order + TDZ) — this boundary turns the next one into a survivable
// reload prompt.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Keep this in the console for the user; we have no telemetry to ship it to.
    // eslint-disable-next-line no-console
    console.error('CPPS Tracker crashed:', error, info)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleReset = () => {
    if (!window.confirm('Reset all local data? This cannot be undone.')) return
    try {
      localStorage.removeItem('cpps_settings')
      localStorage.removeItem('cpps_habits')
      localStorage.removeItem('cpps_logs')
      localStorage.removeItem('cpps_custom_exercises')
      localStorage.removeItem('cpps_exercise_overrides')
    } catch {}
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children

    const message = String(this.state.error?.message || this.state.error || 'Unknown error')
    return (
      <div className="min-h-screen bg-charcoal-900 flex items-center justify-center px-6">
        <div className="max-w-sm w-full bg-charcoal-800 rounded-2xl p-6 space-y-5 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="1.8" className="w-6 h-6">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="13" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-lg font-bold text-gray-100">Something broke</h1>
            <p className="text-xs text-gray-500 leading-relaxed">
              Your data is safe on this device. Try reloading first — if it keeps crashing,
              reset and restore from a backup.
            </p>
          </div>
          <pre className="text-[10px] text-gray-600 bg-charcoal-900 rounded-lg p-2 text-left overflow-x-auto whitespace-pre-wrap break-all">
            {message}
          </pre>
          <div className="flex gap-2">
            <button
              onClick={this.handleReload}
              className="flex-1 bg-amber text-charcoal-900 py-2.5 rounded-xl text-sm font-semibold active:bg-amber-dark transition-colors"
            >
              Reload
            </button>
            <button
              onClick={this.handleReset}
              className="flex-1 bg-red-500/10 text-red-400 py-2.5 rounded-xl text-sm font-medium border border-red-500/20 active:bg-red-500/20 transition-colors"
            >
              Reset data
            </button>
          </div>
        </div>
      </div>
    )
  }
}
