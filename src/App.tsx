import { useEffect } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectSidebar } from '@/components/ProjectSidebar'
import { ViewSwitcher } from '@/components/ViewSwitcher'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { AddTaskDialog } from '@/components/AddTaskDialog'
import { ListView } from '@/components/ListView'
import { KanbanView } from '@/components/KanbanView'
import { CalendarView } from '@/components/CalendarView'
import { useStore } from '@/store'

function App() {
  const currentView = useStore((state) => state.currentView)
  const currentTheme = useStore((state) => state.currentTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme)
  }, [currentTheme])

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="border-b px-4 py-3 flex items-center justify-between bg-background">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">TaskUI</h1>
          <ViewSwitcher />
        </div>
        <div className="flex items-center gap-3">
          <ThemeSwitcher />
          <AddTaskDialog>
            <Button>
              <Plus className="h-4 w-4 mr-1" />
              Add Task
            </Button>
          </AddTaskDialog>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <ProjectSidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          {currentView === 'list' && <ListView />}
          {currentView === 'kanban' && <KanbanView />}
          {currentView === 'calendar' && <CalendarView />}
        </main>
      </div>
    </div>
  )
}

export default App
