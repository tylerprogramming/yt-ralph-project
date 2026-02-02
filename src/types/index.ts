export type TaskStatus = 'todo' | 'in-progress' | 'done'

export interface Task {
  id: string
  title: string
  description: string | null
  dueDate: string | null
  status: TaskStatus
  projectId: string | null
}

export interface Project {
  id: string
  name: string
  color: string
}

export type ViewType = 'list' | 'kanban' | 'calendar'

export type ThemeType =
  | 'light-default'
  | 'dark-default'
  | 'ocean-blue'
  | 'forest-green'
  | 'sunset-orange'
  | 'purple-haze'
