import type { AppData } from '../api/client'

export type TabKey = 'inbox' | 'walls' | 'forms' | 'analytics' | 'settings' | 'upgrade'

export type TabProps = {
  data: AppData
  setData: (updater: (prev: AppData) => AppData) => void
  notify: (message: string) => void
  goTab: (tab: TabKey) => void
}

export const WALL_THEME_LABEL: Record<string, string> = {
  light: 'Daylight', midnight: 'Midnight', editorial: 'Editorial', sunset: 'Sunset',
}
