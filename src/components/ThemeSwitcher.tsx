import { useEffect } from 'react'
import { Palette } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useStore } from '@/store'
import type { ThemeType } from '@/types'

const THEMES: { value: ThemeType; label: string; color: string }[] = [
  { value: 'light-default', label: 'Light Default', color: '#1e293b' },
  { value: 'dark-default', label: 'Dark Default', color: '#0f172a' },
  { value: 'ocean-blue', label: 'Ocean Blue', color: '#0284c7' },
  { value: 'forest-green', label: 'Forest Green', color: '#16a34a' },
  { value: 'sunset-orange', label: 'Sunset Orange', color: '#ea580c' },
  { value: 'purple-haze', label: 'Purple Haze', color: '#7c3aed' },
]

export function ThemeSwitcher() {
  const currentTheme = useStore((state) => state.currentTheme)
  const setTheme = useStore((state) => state.setTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme)
  }, [currentTheme])

  return (
    <Select value={currentTheme} onValueChange={(value) => setTheme(value as ThemeType)}>
      <SelectTrigger className="w-[160px]">
        <Palette className="h-4 w-4 mr-2" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {THEMES.map((theme) => (
          <SelectItem key={theme.value} value={theme.value}>
            <div className="flex items-center gap-2">
              <div
                className="h-4 w-4 rounded-full border"
                style={{ backgroundColor: theme.color }}
              />
              {theme.label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
