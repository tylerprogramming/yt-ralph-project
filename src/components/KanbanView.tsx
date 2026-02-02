import { useState, useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { EditTaskDialog } from '@/components/EditTaskDialog'
import { useStore } from '@/store'
import type { Task, TaskStatus } from '@/types'

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'To Do' },
  { status: 'in-progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
]

export function KanbanView() {
  const tasks = useStore((state) => state.tasks)
  const projects = useStore((state) => state.projects)
  const selectedProjectId = useStore((state) => state.selectedProjectId)
  const updateTask = useStore((state) => state.updateTask)

  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null)

  const filteredTasks = useMemo(() => {
    return selectedProjectId
      ? tasks.filter((task) => task.projectId === selectedProjectId)
      : tasks
  }, [tasks, selectedProjectId])

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      'todo': [],
      'in-progress': [],
      'done': [],
    }
    filteredTasks.forEach((task) => {
      grouped[task.status].push(task)
    })
    return grouped
  }, [filteredTasks])

  const getProject = (projectId: string | null) => {
    if (!projectId) return null
    return projects.find((p) => p.id === projectId)
  }

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverColumn(status)
  }

  const handleDragLeave = () => {
    setDragOverColumn(null)
  }

  const handleDrop = (e: React.DragEvent, newStatus: TaskStatus) => {
    e.preventDefault()
    if (draggedTask && draggedTask.status !== newStatus) {
      updateTask(draggedTask.id, { status: newStatus })
    }
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  const handleDragEnd = () => {
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  return (
    <>
      <div className="flex-1 overflow-auto p-4">
        <div className="flex gap-4 h-full min-h-[500px]">
          {COLUMNS.map(({ status, label }) => {
            const columnTasks = tasksByStatus[status]
            const isOver = dragOverColumn === status

            return (
              <div
                key={status}
                className={`flex-1 min-w-[280px] flex flex-col rounded-lg border bg-muted/30 transition-colors ${
                  isOver ? 'border-primary bg-primary/5' : ''
                }`}
                onDragOver={(e) => handleDragOver(e, status)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, status)}
              >
                <div className="p-3 border-b">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{label}</h3>
                    <Badge variant="secondary">{columnTasks.length}</Badge>
                  </div>
                </div>

                <div className="flex-1 p-2 space-y-2 overflow-auto">
                  {columnTasks.length === 0 ? (
                    <div className="flex items-center justify-center h-24 text-sm text-muted-foreground border-2 border-dashed rounded-md">
                      No tasks
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const project = getProject(task.projectId)
                      const isDragging = draggedTask?.id === task.id

                      return (
                        <Card
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task)}
                          onDragEnd={handleDragEnd}
                          onClick={() => setEditingTask(task)}
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            isDragging ? 'opacity-50 scale-95' : ''
                          }`}
                        >
                          <CardHeader className="p-3 pb-1">
                            <CardTitle className="text-sm font-medium line-clamp-2">
                              {task.title}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-3 pt-0">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              {project && (
                                <div className="flex items-center gap-1">
                                  <div
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: project.color }}
                                  />
                                  <span className="truncate max-w-[100px]">
                                    {project.name}
                                  </span>
                                </div>
                              )}
                              {task.dueDate && (
                                <span>
                                  {format(parseISO(task.dueDate), 'MMM d')}
                                </span>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <EditTaskDialog
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
      />
    </>
  )
}
