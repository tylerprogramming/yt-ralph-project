import { create } from 'zustand'
import type { Task, Project, ViewType, ThemeType } from '@/types'
import {
  getTasks,
  saveTasks,
  getProjects,
  saveProjects,
  getView,
  saveView,
  getTheme,
  saveTheme,
} from '@/lib/storage'

interface TaskStore {
  tasks: Task[]
  projects: Project[]
  currentView: ViewType
  currentTheme: ThemeType
  selectedProjectId: string | null

  addTask: (task: Omit<Task, 'id'>) => void
  updateTask: (id: string, updates: Partial<Omit<Task, 'id'>>) => void
  deleteTask: (id: string) => void

  addProject: (project: Omit<Project, 'id'>) => void
  updateProject: (id: string, updates: Partial<Omit<Project, 'id'>>) => void
  deleteProject: (id: string) => void

  setView: (view: ViewType) => void
  setTheme: (theme: ThemeType) => void
  setSelectedProjectId: (projectId: string | null) => void
}

function generateId(): string {
  return crypto.randomUUID()
}

export const useStore = create<TaskStore>((set, get) => ({
  tasks: getTasks(),
  projects: getProjects(),
  currentView: getView(),
  currentTheme: getTheme(),
  selectedProjectId: null,

  addTask: (task) => {
    const newTask: Task = { ...task, id: generateId() }
    const tasks = [...get().tasks, newTask]
    saveTasks(tasks)
    set({ tasks })
  },

  updateTask: (id, updates) => {
    const tasks = get().tasks.map((task) =>
      task.id === id ? { ...task, ...updates } : task
    )
    saveTasks(tasks)
    set({ tasks })
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter((task) => task.id !== id)
    saveTasks(tasks)
    set({ tasks })
  },

  addProject: (project) => {
    const newProject: Project = { ...project, id: generateId() }
    const projects = [...get().projects, newProject]
    saveProjects(projects)
    set({ projects })
  },

  updateProject: (id, updates) => {
    const projects = get().projects.map((project) =>
      project.id === id ? { ...project, ...updates } : project
    )
    saveProjects(projects)
    set({ projects })
  },

  deleteProject: (id) => {
    const projects = get().projects.filter((project) => project.id !== id)
    saveProjects(projects)
    set({ projects })
    // Also clear project association from tasks
    const tasks = get().tasks.map((task) =>
      task.projectId === id ? { ...task, projectId: null } : task
    )
    saveTasks(tasks)
    set({ tasks })
  },

  setView: (view) => {
    saveView(view)
    set({ currentView: view })
  },

  setTheme: (theme) => {
    saveTheme(theme)
    set({ currentTheme: theme })
  },

  setSelectedProjectId: (projectId) => {
    set({ selectedProjectId: projectId })
  },
}))
