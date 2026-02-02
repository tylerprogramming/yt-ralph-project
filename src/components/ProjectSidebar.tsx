import { FolderKanban, Plus, ListTodo } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AddProjectDialog } from '@/components/AddProjectDialog'
import { useStore } from '@/store'
import { cn } from '@/lib/utils'

export function ProjectSidebar() {
  const projects = useStore((state) => state.projects)
  const selectedProjectId = useStore((state) => state.selectedProjectId)
  const setSelectedProjectId = useStore((state) => state.setSelectedProjectId)

  return (
    <aside className="w-64 border-r bg-muted/30 p-4 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Projects
        </h2>
        <AddProjectDialog>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Plus className="h-4 w-4" />
          </Button>
        </AddProjectDialog>
      </div>

      <nav className="space-y-1 flex-1">
        <button
          onClick={() => setSelectedProjectId(null)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors',
            selectedProjectId === null
              ? 'bg-primary text-primary-foreground'
              : 'hover:bg-muted'
          )}
        >
          <ListTodo className="h-4 w-4" />
          All Tasks
        </button>

        {projects.length === 0 ? (
          <div className="py-8 text-center">
            <FolderKanban className="h-10 w-10 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground mb-3">No projects yet</p>
            <AddProjectDialog>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Create a project
              </Button>
            </AddProjectDialog>
          </div>
        ) : (
          projects.map((project) => (
            <button
              key={project.id}
              onClick={() => setSelectedProjectId(project.id)}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors',
                selectedProjectId === project.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              )}
            >
              <div
                className="h-3 w-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: project.color }}
              />
              <span className="truncate">{project.name}</span>
            </button>
          ))
        )}
      </nav>
    </aside>
  )
}
