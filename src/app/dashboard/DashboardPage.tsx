import { BarChart, Bar, CartesianGrid, Legend, PieChart, Pie, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { useStore } from '../../store/useStore'

const pieColors = ['#94a3b8', '#3b82f6', '#f59e0b', '#ef4444']

export function DashboardPage() {
  const { issues, tasks, rooms, activity } = useStore()

  const kpis = [
    { label: 'Open Issues', value: issues.filter((i) => i.status !== 'done').length },
    { label: 'Critical Issues', value: issues.filter((i) => i.priority === 3).length },
    { label: 'Rooms Out of Order', value: rooms.filter((r) => r.status === 'out_of_order').length },
    { label: 'Tasks In Progress', value: tasks.filter((t) => t.status === 'in_progress').length },
  ]

  const byPriority = [0, 1, 2, 3].map((p) => ({
    name: `P${p}`,
    value: issues.filter((i) => i.priority === p).length,
  }))

  const statuses = ['assigned', 'accepted', 'in_progress', 'done', 'closed'] as const
  const byStatus = statuses.map((status) => ({
    status: status.replace('_', ' '),
    count: tasks.filter((t) => t.status === status).length,
  }))

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold text-brand-blue">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="mb-2 font-semibold text-slate-700">Issues by Priority</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byPriority} dataKey="value" nameKey="name" outerRadius={88}>
                  {byPriority.map((_, index) => (
                    <Cell key={index} fill={pieColors[index]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="mb-2 font-semibold text-slate-700">Tasks by Status</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byStatus}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#004791" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="mb-2 font-semibold text-slate-700">Activity Feed</p>
        <div className="space-y-2">
          {activity.slice(0, 8).map((item) => (
            <div key={item.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
              {item.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
