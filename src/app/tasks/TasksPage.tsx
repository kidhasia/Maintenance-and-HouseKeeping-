import { TaskCard } from '../../components/TaskCard'
import { useStore } from '../../store/useStore'

export function TasksPage() {
  const { tasks, issues, rooms, updateTaskStatus, search } = useStore()

  const filtered = tasks.filter((task) => {
    const roomNumber = rooms.find((room) => room.id === task.roomId)?.number ?? ''
    return roomNumber.includes(search) || task.id.includes(search)
  })

  return (
    <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
      {filtered.map((task) => {
        const issue = issues.find((i) => i.id === task.issueId)
        const room = rooms.find((r) => r.id === task.roomId)
        return (
          <TaskCard
            key={task.id}
            task={task}
            roomNumber={room?.number ?? '-'}
            issueLabel={issue?.issueType ?? 'Issue'}
            onChange={(next) => updateTaskStatus(task.id, next)}
          />
        )
      })}
    </div>
  )
}
