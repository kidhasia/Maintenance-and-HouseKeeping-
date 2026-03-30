import { apiShapes, useApp } from '../context/AppStore'

export function AdminPanel() {
  const { state, dispatch } = useApp()

  return (
    <div className="px-4 pb-12 max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-lg font-bold text-brand-blue">Admin — inventory & automation</h2>
        <p className="text-sm text-slate-600">Preventive schedules, stock levels, integration stubs</p>
      </div>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">Inventory</h3>
        <p className="text-xs text-slate-500 mb-3">Auto-deduct on task completion; low-stock alerts to admin role.</p>
        <ul className="space-y-2">
          {state.inventory.map((i) => (
            <li
              key={i.id}
              className={`flex justify-between rounded-xl px-3 py-2 border ${
                i.quantity <= i.lowStockThreshold ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-slate-50'
              }`}
            >
              <span>
                <span className="font-medium">{i.name}</span>
                <span className="text-slate-500 text-sm ml-2">{i.sku}</span>
              </span>
              <span className="font-mono text-sm">
                {i.quantity} {i.unit}
                {i.quantity <= i.lowStockThreshold && (
                  <span className="text-red-600 text-xs ml-2">LOW</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">Preventive maintenance</h3>
        <p className="text-sm text-slate-600 mb-3">
          Demo: manually generate the next scheduled task (monthly AC / weekly plumbing).
        </p>
        <ul className="space-y-3">
          {state.preventive.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="font-medium text-slate-900">{p.label}</p>
                <p className="text-xs text-slate-500">
                  Every {p.intervalDays}d · Last: {p.lastRunAt ? new Date(p.lastRunAt).toLocaleString() : '—'}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg bg-brand-blue text-white text-sm px-3 py-2 font-medium"
                onClick={() => dispatch({ type: 'TRIGGER_PREVENTIVE', scheduleId: p.id })}
              >
                Generate task
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl bg-gradient-to-br from-brand-blue/5 to-brand-orange/5 border border-slate-200 p-5">
        <h3 className="font-semibold text-brand-blue">API & integration (reference)</h3>
        <ul className="mt-2 text-sm font-mono text-slate-700 space-y-1">
          <li>{apiShapes.createTask}</li>
          <li>{apiShapes.updateStatus}</li>
          <li>{apiShapes.assign}</li>
          <li>{apiShapes.fetchByUser}</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-dashed border-brand-orange/40 p-5 bg-white/50">
        <h3 className="font-semibold text-brand-orange">Enterprise roadmap</h3>
        <ul className="mt-2 text-sm text-slate-600 list-disc list-inside space-y-1">
          <li>AI task prediction from history</li>
          <li>QR code per room for instant issue reporting</li>
          <li>Offline housekeeping + sync</li>
          <li>Voice input for issues</li>
          <li>IoT sensor alerts (AC failure)</li>
        </ul>
      </section>
    </div>
  )
}
