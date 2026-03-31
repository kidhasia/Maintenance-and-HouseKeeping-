import { Search, Moon, Sun } from 'lucide-react'

export function Navbar({
  search,
  onSearch,
  darkMode,
  toggleDarkMode,
}: {
  search: string
  onSearch: (value: string) => void
  darkMode: boolean
  toggleDarkMode: () => void
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-bold text-brand-blue">Maintenance Simulation</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <Search size={14} className="text-slate-400" />
            <input
              className="w-48 bg-transparent text-sm outline-none"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search room / issue"
            />
          </div>
          <button
            type="button"
            className="rounded-xl border border-slate-200 bg-white p-2 hover:bg-slate-50"
            onClick={toggleDarkMode}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  )
}
