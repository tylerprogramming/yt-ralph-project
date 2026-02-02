import type { Task, Project, ViewType, ThemeType } from '@/types'

const TASKS_KEY = 'taskui-tasks'
const PROJECTS_KEY = 'taskui-projects'
const VIEW_KEY = 'taskui-view'
const THEME_KEY = 'taskui-theme'

export function getTasks(): Task[] {
  try {
    const data = localStorage.getItem(TASKS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
}

export function getProjects(): Project[] {
  try {
    const data = localStorage.getItem(PROJECTS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function getView(): ViewType {
  try {
    const data = localStorage.getItem(VIEW_KEY)
    return (data as ViewType) || 'list'
  } catch {
    return 'list'
  }
}

export function saveView(view: ViewType): void {
  localStorage.setItem(VIEW_KEY, view)
}

export function getTheme(): ThemeType {
  try {
    const data = localStorage.getItem(THEME_KEY)
    return (data as ThemeType) || 'light-default'
  } catch {
    return 'light-default'
  }
}

export function saveTheme(theme: ThemeType): void {
  localStorage.setItem(THEME_KEY, theme)
}
