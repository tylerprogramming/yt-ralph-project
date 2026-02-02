import { useState, useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isToday,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EditTaskDialog } from '@/components/EditTaskDialog'
import { AddTaskDialog } from '@/components/AddTaskDialog'
import { useStore } from '@/store'
import type { Task } from '@/types'
import { cn } from '@/lib/utils'

export function CalendarView() {
  const tasks = useStore((state) => state.tasks)
  const projects = useStore((state) => state.projects)
  const selectedProjectId = useStore((state) => state.selectedProjectId)

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [addingDate, setAddingDate] = useState<Date | null>(null)

  const filteredTasks = useMemo(() => {
    return selectedProjectId
      ? tasks.filter((task) => task.projectId === selectedProjectId)
      : tasks
  }, [tasks, selectedProjectId])

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    filteredTasks.forEach((task) => {
      if (task.dueDate) {
        const dateKey = task.dueDate
        const existing = map.get(dateKey) || []
        map.set(dateKey, [...existing, task])
      }
    })
    return map
  }, [filteredTasks])

  const unscheduledTasks = useMemo(() => {
    return filteredTasks.filter((task) => !task.dueDate)
  }, [filteredTasks])

  const getProject = (projectId: string | null) => {
    if (!projectId) return null
    return projects.find((p) => p.id === projectId)
  }

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const days: Date[] = []
    let day = startDate
    while (day <= endDate) {
      days.push(day)
      day = addDays(day, 1)
    }
    return days
  }, [currentMonth])

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))

  return (
    <>
      <div className="flex-1 overflow-auto p-4">
        <div className="flex gap-4 h-full">
          {/* Calendar Grid */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <div className="flex gap-1">
                <Button variant="outline" size="icon" onClick={goToPreviousMonth}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={goToNextMonth}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 flex-1 border-t border-l">
              {calendarDays.map((day) => {
                const dateKey = format(day, 'yyyy-MM-dd')
                const dayTasks = tasksByDate.get(dateKey) || []
                const isCurrentMonth = isSameMonth(day, currentMonth)
                const isCurrentDay = isToday(day)

                return (
                  <div
                    key={dateKey}
                    className={cn(
                      'border-r border-b p-1 min-h-[100px] cursor-pointer transition-colors hover:bg-muted/50',
                      !isCurrentMonth && 'bg-muted/20 text-muted-foreground'
                    )}
                    onClick={() => setAddingDate(day)}
                  >
                    <div
                      className={cn(
                        'text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1',
                        isCurrentDay && 'bg-primary text-primary-foreground'
                      )}
                    >
                      {format(day, 'd')}
                    </div>
                    <div className="space-y-1">
                      {dayTasks.slice(0, 3).map((task) => {
                        const project = getProject(task.projectId)
                        return (
                          <button
                            key={task.id}
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingTask(task)
                            }}
                            className="w-full text-left px-1.5 py-0.5 text-xs rounded bg-primary/10 hover:bg-primary/20 truncate flex items-center gap-1"
                          >
                            {project && (
                              <div
                                className="h-1.5 w-1.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: project.color }}
                              />
                            )}
                            <span className="truncate">{task.title}</span>
                          </button>
                        )
                      })}
                      {dayTasks.length > 3 && (
                        <div className="text-xs text-muted-foreground px-1.5">
                          +{dayTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Unscheduled Tasks */}
          <Card className="w-64 flex-shrink-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Unscheduled ({unscheduledTasks.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 overflow-auto max-h-[calc(100vh-200px)]">
              {unscheduledTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No unscheduled tasks
                </p>
              ) : (
                unscheduledTasks.map((task) => {
                  const project = getProject(task.projectId)
                  return (
                    <button
                      key={task.id}
                      onClick={() => setEditingTask(task)}
                      className="w-full text-left p-2 text-sm rounded-md border hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {project && (
                          <div
                            className="h-2 w-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: project.color }}
                          />
                        )}
                        <span className="truncate">{task.title}</span>
                      </div>
                    </button>
                  )
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <EditTaskDialog
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
      />

      {addingDate && (
        <AddTaskDialog defaultDate={addingDate}>
          <span
            ref={(el) => {
              if (el) {
                el.click()
                setAddingDate(null)
              }
            }}
          />
        </AddTaskDialog>
      )}
    </>
  )
}
