import { List, Columns3, Calendar } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useStore } from '@/store'
import type { ViewType } from '@/types'

export function ViewSwitcher() {
  const currentView = useStore((state) => state.currentView)
  const setView = useStore((state) => state.setView)

  return (
    <ToggleGroup
      type="single"
      value={currentView}
      onValueChange={(value) => value && setView(value as ViewType)}
    >
      <ToggleGroupItem value="list" aria-label="List view">
        <List className="h-4 w-4 mr-1" />
        List
      </ToggleGroupItem>
      <ToggleGroupItem value="kanban" aria-label="Kanban view">
        <Columns3 className="h-4 w-4 mr-1" />
        Kanban
      </ToggleGroupItem>
      <ToggleGroupItem value="calendar" aria-label="Calendar view">
        <Calendar className="h-4 w-4 mr-1" />
        Calendar
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
