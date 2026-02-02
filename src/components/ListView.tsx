import { useState, useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { ArrowUpDown, ArrowUp, ArrowDown, Plus, ListTodo } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EditTaskDialog } from '@/components/EditTaskDialog'
import { AddTaskDialog } from '@/components/AddTaskDialog'
import { useStore } from '@/store'
import type { Task, TaskStatus } from '@/types'

type SortDirection = 'asc' | 'desc' | null

const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
}

const STATUS_VARIANTS: Record<TaskStatus, 'default' | 'secondary' | 'outline'> = {
  'todo': 'secondary',
  'in-progress': 'default',
  'done': 'outline',
}

export function ListView() {
  const tasks = useStore((state) => state.tasks)
  const projects = useStore((state) => state.projects)
  const selectedProjectId = useStore((state) => state.selectedProjectId)
  const updateTask = useStore((state) => state.updateTask)

  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const filteredAndSortedTasks = useMemo(() => {
    let result = selectedProjectId
      ? tasks.filter((task) => task.projectId === selectedProjectId)
      : tasks

    if (sortDirection) {
      result = [...result].sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return sortDirection === 'asc' ? 1 : -1
        if (!b.dueDate) return sortDirection === 'asc' ? -1 : 1
        const comparison = a.dueDate.localeCompare(b.dueDate)
        return sortDirection === 'asc' ? comparison : -comparison
      })
    }

    return result
  }, [tasks, selectedProjectId, sortDirection])

  const toggleSort = () => {
    setSortDirection((current) => {
      if (current === null) return 'asc'
      if (current === 'asc') return 'desc'
      return null
    })
  }

  const getProject = (projectId: string | null) => {
    if (!projectId) return null
    return projects.find((p) => p.id === projectId)
  }

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus })
  }

  if (filteredAndSortedTasks.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <ListTodo className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium mb-2">No tasks yet</h3>
        <p className="text-muted-foreground mb-4 text-center">
          Get started by creating your first task
        </p>
        <AddTaskDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create your first task
          </Button>
        </AddTaskDialog>
      </div>
    )
  }

  return (
    <>
      <div className="flex-1 overflow-auto p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Title</TableHead>
              <TableHead
                className="w-[20%] cursor-pointer select-none"
                onClick={toggleSort}
              >
                <div className="flex items-center gap-1">
                  Due Date
                  {sortDirection === null && (
                    <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                  )}
                  {sortDirection === 'asc' && <ArrowUp className="h-4 w-4" />}
                  {sortDirection === 'desc' && <ArrowDown className="h-4 w-4" />}
                </div>
              </TableHead>
              <TableHead className="w-[20%]">Status</TableHead>
              <TableHead className="w-[20%]">Project</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedTasks.map((task) => {
              const project = getProject(task.projectId)
              return (
                <TableRow
                  key={task.id}
                  className="cursor-pointer"
                  onClick={() => setEditingTask(task)}
                >
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell>
                    {task.dueDate
                      ? format(parseISO(task.dueDate), 'MMM d, yyyy')
                      : '—'}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Select
                      value={task.status}
                      onValueChange={(value) =>
                        handleStatusChange(task.id, value as TaskStatus)
                      }
                    >
                      <SelectTrigger className="w-[130px]">
                        <SelectValue>
                          <Badge variant={STATUS_VARIANTS[task.status]}>
                            {STATUS_LABELS[task.status]}
                          </Badge>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todo">
                          <Badge variant="secondary">To Do</Badge>
                        </SelectItem>
                        <SelectItem value="in-progress">
                          <Badge variant="default">In Progress</Badge>
                        </SelectItem>
                        <SelectItem value="done">
                          <Badge variant="outline">Done</Badge>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {project ? (
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: project.color }}
                        />
                        <span className="truncate">{project.name}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <EditTaskDialog
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
      />
    </>
  )
}
