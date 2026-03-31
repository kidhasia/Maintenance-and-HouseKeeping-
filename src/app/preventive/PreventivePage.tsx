import { useStore } from '../../store/useStore'

export function PreventivePage() {
  const { preventive, runMaintenanceNow } = useStore()

  return (
    <div className="p-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Frequency</th>
              <th className="px-4 py-3">Next Run</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {preventive.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{item.equipment}</td>
                <td className="px-4 py-3">{item.frequency}</td>
                <td className="px-4 py-3">{item.nextRun}</td>
                <td className="px-4 py-3 capitalize">{item.status}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white"
                    onClick={() => runMaintenanceNow(item.id)}
                  >
                    Run Maintenance Now
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
