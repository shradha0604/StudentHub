import type { LucideIcon } from 'lucide-react'
import {
  Library,
  BookMarked,
  BookOpen,
  Cpu,
  FileText,
  ClipboardCheck,
  Compass,
  Edit,
  Layers,
  Settings,
} from 'lucide-react'

export interface NavItem {
  name: string
  path: string
  icon: LucideIcon
  description?: string
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { name: 'My Library', path: '/dashboard', icon: Library },
  { name: 'Bookshelf', path: '/bookshelf', icon: BookMarked },
  { name: 'Reading Room', path: '/reading-room', icon: BookOpen },
]

export const STUDY_TOOLS_ITEMS: NavItem[] = [
  {
    name: 'AI Tutor',
    path: '/tutor',
    icon: Cpu,
    description: 'Ask questions and explore concepts',
  },
  {
    name: 'Notes',
    path: '/notes',
    icon: FileText,
    description: 'Summarize and organize study notes',
  },
  {
    name: 'Quiz Generator',
    path: '/quiz',
    icon: ClipboardCheck,
    description: 'Practice questions by topic',
  },
  {
    name: 'Study Planner',
    path: '/planner',
    icon: Compass,
    description: 'Focus timer and revision schedules',
  },
  {
    name: 'Assignment Helper',
    path: '/assignment-helper',
    icon: Edit,
    description: 'Draft structured reference outlines',
  },
  {
    name: 'Flashcards',
    path: '/flashcards',
    icon: Layers,
    description: 'Review key concepts with index cards',
  },
]

export const PREFERENCES_NAV_ITEM: NavItem = {
  name: 'Preferences',
  path: '/settings',
  icon: Settings,
}
