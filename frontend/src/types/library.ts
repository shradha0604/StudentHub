/**
 * Frontend domain types for Phase 3 – Personal Library Dashboard.
 *
 * Kept separate from `types/api.ts` until backend library endpoints and schemas
 * are finalized with the backend developer.
 */

export type ReadingStatus = 'not_started' | 'reading' | 'completed'

export interface SpineTheme {
  id: string
  label: string
  className: string
}

export interface LibraryBook {
  id: string
  title: string
  author: string
  code: string
  category: string
  totalPages: number
  pagesRead: number
  status: ReadingStatus
  spineColor: string
  height: string
  description: string
  chapters: string[]
  updatedAt: string
}

export type CreateBookInput = Omit<LibraryBook, 'id' | 'status' | 'updatedAt'> & {
  status?: ReadingStatus
}

export type UpdateBookInput = Partial<Omit<LibraryBook, 'id' | 'updatedAt'>>

export interface LibraryNote {
  id: string
  title: string
  content: string
  subject: string
  bookId?: string
  tags: string[]
  pinned: boolean
  updatedAt: string
}

export type CreateNoteInput = Omit<LibraryNote, 'id' | 'updatedAt'>
export type UpdateNoteInput = Partial<Omit<LibraryNote, 'id' | 'updatedAt'>>

export type ResourceCategory =
  | 'Lecture Notes'
  | 'Research Paper'
  | 'Video Lecture'
  | 'Reference Link'
  | 'Study Guide'

export interface LearningResource {
  id: string
  title: string
  category: ResourceCategory
  subject: string
  format: string
  url?: string
  description: string
  bookId?: string
  addedAt: string
}

export type CreateResourceInput = Omit<LearningResource, 'id' | 'addedAt'>

export interface LibrarySnapshot {
  books: LibraryBook[]
  notes: LibraryNote[]
  resources: LearningResource[]
}

export interface LibraryService {
  fetchLibrary: () => Promise<LibrarySnapshot>
  createBook: (input: CreateBookInput) => Promise<LibraryBook>
  updateBook: (id: string, input: UpdateBookInput) => Promise<LibraryBook>
  removeBook: (id: string) => Promise<void>
  createNote: (input: CreateNoteInput) => Promise<LibraryNote>
  updateNote: (id: string, input: UpdateNoteInput) => Promise<LibraryNote>
  removeNote: (id: string) => Promise<void>
  createResource: (input: CreateResourceInput) => Promise<LearningResource>
  removeResource: (id: string) => Promise<void>
  resetDemoData: () => Promise<LibrarySnapshot>
}
