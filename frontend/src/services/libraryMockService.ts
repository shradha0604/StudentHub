/**
 * TEMPORARY FRONTEND MOCK DATA & LOCAL PERSISTENCE SERVICE (Phase 3)
 *
 * Isolates Personal Library Dashboard data (books, study notes, learning
 * resources, reading progress) in browser localStorage so the frontend can be
 * developed and demonstrated independently while the backend is unavailable.
 *
 * Replace this adapter with real API calls once backend Phase 3 endpoints
 * are agreed upon. Do NOT treat this data as live server state.
 */

import type {
  CreateBookInput,
  CreateNoteInput,
  CreateResourceInput,
  LearningResource,
  LibraryBook,
  LibraryNote,
  LibraryService,
  LibrarySnapshot,
  ReadingStatus,
  SpineTheme,
  UpdateBookInput,
  UpdateNoteInput,
} from '../types/library'

const STORAGE_KEY = 'studenthub_phase3_library_v1'

export const SPINE_THEMES: SpineTheme[] = [
  { id: 'sage', label: 'Forest Sage', className: 'bg-[#2F5D50] text-white' },
  { id: 'walnut', label: 'Warm Walnut', className: 'bg-[#8B5E3C] text-white' },
  { id: 'parchment', label: 'Linen Oak', className: 'bg-[#C8A97E] text-[#292B29]' },
  { id: 'slate', label: 'Deep Pine', className: 'bg-[#40544F] text-white' },
  { id: 'umber', label: 'Espresso Umber', className: 'bg-[#5C4A3C] text-white' },
  { id: 'ink', label: 'Archival Slate', className: 'bg-[#2B3E50] text-white' },
]

export const RESOURCE_CATEGORIES = [
  'Lecture Notes',
  'Research Paper',
  'Video Lecture',
  'Reference Link',
  'Study Guide',
] as const

const SEED_BOOKS: LibraryBook[] = [
  {
    id: 'book-os-304',
    title: 'Operating Systems',
    author: 'Abraham Silberschatz',
    code: 'CS-304',
    category: 'Systems',
    totalPages: 520,
    pagesRead: 312,
    status: 'reading',
    spineColor: 'bg-[#8B5E3C] text-white',
    height: 'h-[145px]',
    description:
      'Core principles of process scheduling, concurrency, virtual memory, and file system architecture.',
    chapters: [
      'Module 1: Process Management & Threads',
      'Module 2: CPU Scheduling Policies',
      'Module 3: Concurrency & Deadlocks',
      'Module 4: Virtual Memory & Page Replacement',
    ],
    updatedAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 'book-dbms-302',
    title: 'DBMS',
    author: 'Raghu Ramakrishnan',
    code: 'CS-302',
    category: 'Databases',
    totalPages: 412,
    pagesRead: 185,
    status: 'reading',
    spineColor: 'bg-[#2F5D50] text-white',
    height: 'h-[135px]',
    description:
      'Relational algebra, query optimization, indexing structures, and ACID transaction management.',
    chapters: [
      'Module 1: Entity-Relationship Modeling',
      'Module 2: Relational Algebra & SQL',
      'Module 3: B+ Trees & Indexing',
      'Module 4: Concurrency Control & Recovery',
    ],
    updatedAt: '2026-12-02T16:30:00.000Z',
  },
  {
    id: 'book-cn-306',
    title: 'Computer Networks',
    author: 'Andrew S. Tanenbaum',
    code: 'CS-306',
    category: 'Networking',
    totalPages: 380,
    pagesRead: 114,
    status: 'reading',
    spineColor: 'bg-[#C8A97E] text-[#292B29]',
    height: 'h-[125px]',
    description:
      'Layered protocol stacks, routing algorithms, TCP congestion control, and application protocols.',
    chapters: [
      'Module 1: Physical & Data Link Layers',
      'Module 2: IP Addressing & Routing',
      'Module 3: TCP/UDP Transport Protocols',
      'Module 4: DNS, HTTP & TLS Foundations',
    ],
    updatedAt: '2026-12-01T14:20:00.000Z',
  },
  {
    id: 'book-cloud-401',
    title: 'Cloud Computing',
    author: 'Rajkumar Buyya',
    code: 'CS-401',
    category: 'Distributed Systems',
    totalPages: 310,
    pagesRead: 233,
    status: 'reading',
    spineColor: 'bg-[#40544F] text-white',
    height: 'h-[130px]',
    description:
      'Virtualization, container orchestration, serverless patterns, and fault-tolerant cloud storage.',
    chapters: [
      'Module 1: Virtualization & Hypervisors',
      'Module 2: Distributed Storage Patterns',
      'Module 3: Container Orchestration',
      'Module 4: Multi-Tenant Reliability',
    ],
    updatedAt: '2026-11-29T09:15:00.000Z',
  },
  {
    id: 'book-dsa-201',
    title: 'Data Structures',
    author: 'Thomas H. Cormen',
    code: 'CS-201',
    category: 'Algorithms',
    totalPages: 480,
    pagesRead: 480,
    status: 'completed',
    spineColor: 'bg-[#5C4A3C] text-white',
    height: 'h-[140px]',
    description:
      'Asymptotic analysis, balanced trees, graph traversal, and dynamic programming techniques.',
    chapters: [
      'Module 1: Complexity & Recurrences',
      'Module 2: Trees, Heaps & Hash Tables',
      'Module 3: Graph Algorithms',
      'Module 4: Dynamic Programming',
    ],
    updatedAt: '2026-11-20T18:45:00.000Z',
  },
  {
    id: 'book-cd-405',
    title: 'Compiler Design',
    author: 'Alfred V. Aho',
    code: 'CS-405',
    category: 'Systems',
    totalPages: 450,
    pagesRead: 0,
    status: 'not_started',
    spineColor: 'bg-[#2B3E50] text-white',
    height: 'h-[138px]',
    description:
      'Lexical analysis, syntax-directed translation, intermediate code generation, and optimization.',
    chapters: [
      'Module 1: Lexical Analysis & Automata',
      'Module 2: Top-Down & Bottom-Up Parsing',
      'Module 3: Type Checking & Intermediate IR',
      'Module 4: Code Generation & Optimization',
    ],
    updatedAt: '2026-11-18T11:00:00.000Z',
  },
]

const SEED_NOTES: LibraryNote[] = [
  {
    id: 'note-virtual-memory',
    title: 'Virtual Memory & Page Replacement Notes',
    content:
      'Demand paging defers loading pages until a page fault occurs. Compare FIFO (prone to Belady’s anomaly) with LRU and Clock algorithms for practical frame replacement.',
    subject: 'Operating Systems',
    bookId: 'book-os-304',
    tags: ['paging', 'exam-prep', 'memory'],
    pinned: true,
    updatedAt: '2026-12-03T09:15:00.000Z',
  },
  {
    id: 'note-query-opt',
    title: 'Query Execution & B+ Tree Indexing',
    content:
      'B+ trees keep all record pointers at leaf nodes, making range scans sequential. Remember to check index selectivity before adding composite keys.',
    subject: 'DBMS',
    bookId: 'book-dbms-302',
    tags: ['indexing', 'sql'],
    pinned: true,
    updatedAt: '2026-12-02T17:40:00.000Z',
  },
  {
    id: 'note-tcp-congestion',
    title: 'TCP Slow Start vs Congestion Avoidance',
    content:
      'cwnd doubles each RTT during slow start until reaching ssthresh, then grows linearly (+1 MSS per RTT) to probe bandwidth without triggering packet loss.',
    subject: 'Computer Networks',
    bookId: 'book-cn-306',
    tags: ['tcp', 'transport-layer'],
    pinned: false,
    updatedAt: '2026-12-01T15:10:00.000Z',
  },
]

const SEED_RESOURCES: LearningResource[] = [
  {
    id: 'res-os-slides',
    title: 'Lecture 3: Virtual Memory & Page Tables',
    category: 'Lecture Notes',
    subject: 'Operating Systems',
    format: 'PDF · 2.4 MB',
    description:
      'Annotated slide deck covering multi-level page tables, TLB hit ratios, and copy-on-write fork semantics.',
    bookId: 'book-os-304',
    addedAt: '2026-12-02T11:00:00.000Z',
  },
  {
    id: 'res-dbms-guide',
    title: 'SQL Query Optimization Reference Sheet',
    category: 'Study Guide',
    subject: 'DBMS',
    format: 'Markdown · 15 KB',
    description:
      'Concise checklist for reading EXPLAIN plans, join strategies (nested-loop, hash, sort-merge), and normalization.',
    bookId: 'book-dbms-302',
    addedAt: '2026-12-01T08:45:00.000Z',
  },
  {
    id: 'res-cn-paper',
    title: 'Congestion Avoidance and Control (Van Jacobson)',
    category: 'Research Paper',
    subject: 'Computer Networks',
    format: 'PDF · 1.8 MB',
    url: 'https://ee.lbl.gov/papers/congavoid.pdf',
    description:
      'Classic foundational paper introducing slow start, congestion avoidance, and round-trip variance estimation.',
    bookId: 'book-cn-306',
    addedAt: '2026-11-30T19:20:00.000Z',
  },
  {
    id: 'res-mit-dsa',
    title: 'MIT OCW: Dynamic Programming & Memoization',
    category: 'Video Lecture',
    subject: 'Data Structures',
    format: 'Lecture · 52 min',
    url: 'https://ocw.mit.edu/',
    description:
      'Step-by-step walkthrough of subproblem DAGs, topological ordering, and bottom-up table construction.',
    bookId: 'book-dsa-201',
    addedAt: '2026-11-26T14:00:00.000Z',
  },
]

function createSeedSnapshot(): LibrarySnapshot {
  return {
    books: SEED_BOOKS.map((book) => ({ ...book, chapters: [...book.chapters] })),
    notes: SEED_NOTES.map((note) => ({ ...note, tags: [...note.tags] })),
    resources: SEED_RESOURCES.map((res) => ({ ...res })),
  }
}

export function deriveReadingStatus(
  pagesRead: number,
  totalPages: number,
  explicitStatus?: ReadingStatus
): ReadingStatus {
  const safeTotal = Math.max(1, totalPages)
  const safeRead = Math.max(0, Math.min(pagesRead, safeTotal))
  if (safeRead >= safeTotal) return 'completed'
  if (safeRead === 0 && explicitStatus !== 'reading') return 'not_started'
  if (explicitStatus === 'completed' && safeRead < safeTotal) return 'reading'
  return safeRead > 0 ? 'reading' : explicitStatus ?? 'not_started'
}

export function calculateBookProgress(book: Pick<LibraryBook, 'pagesRead' | 'totalPages'>): number {
  if (book.totalPages <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((book.pagesRead / book.totalPages) * 100)))
}

function readSnapshot(): LibrarySnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seed = createSeedSnapshot()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw) as Partial<LibrarySnapshot>
    if (
      !Array.isArray(parsed.books) ||
      !Array.isArray(parsed.notes) ||
      !Array.isArray(parsed.resources)
    ) {
      const seed = createSeedSnapshot()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    return {
      books: parsed.books,
      notes: parsed.notes,
      resources: parsed.resources,
    }
  } catch {
    return createSeedSnapshot()
  }
}

function writeSnapshot(snapshot: LibrarySnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    // Ignore storage quota errors in preview mode
  }
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

const delay = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export const libraryMockService: LibraryService = {
  async fetchLibrary(): Promise<LibrarySnapshot> {
    await delay(160)
    return readSnapshot()
  },

  async createBook(input: CreateBookInput): Promise<LibraryBook> {
    await delay(80)
    const snapshot = readSnapshot()
    const totalPages = Math.max(1, Math.round(input.totalPages))
    const pagesRead = Math.max(0, Math.min(Math.round(input.pagesRead), totalPages))
    const newBook: LibraryBook = {
      ...input,
      id: generateId('book'),
      totalPages,
      pagesRead,
      status: deriveReadingStatus(pagesRead, totalPages, input.status),
      updatedAt: new Date().toISOString(),
    }
    snapshot.books = [newBook, ...snapshot.books]
    writeSnapshot(snapshot)
    return newBook
  },

  async updateBook(id: string, input: UpdateBookInput): Promise<LibraryBook> {
    await delay(60)
    const snapshot = readSnapshot()
    const index = snapshot.books.findIndex((b) => b.id === id)
    if (index === -1) {
      throw new Error('Volume not found in local catalog.')
    }
    const existing = snapshot.books[index]
    const totalPages = Math.max(1, Math.round(input.totalPages ?? existing.totalPages))
    const rawPagesRead = input.pagesRead ?? existing.pagesRead
    const pagesRead = Math.max(0, Math.min(Math.round(rawPagesRead), totalPages))
    const status = deriveReadingStatus(pagesRead, totalPages, input.status ?? existing.status)

    const updated: LibraryBook = {
      ...existing,
      ...input,
      totalPages,
      pagesRead,
      status,
      updatedAt: new Date().toISOString(),
    }
    snapshot.books[index] = updated
    writeSnapshot(snapshot)
    return updated
  },

  async removeBook(id: string): Promise<void> {
    await delay(60)
    const snapshot = readSnapshot()
    snapshot.books = snapshot.books.filter((b) => b.id !== id)
    snapshot.notes = snapshot.notes.map((note) =>
      note.bookId === id ? { ...note, bookId: undefined } : note
    )
    snapshot.resources = snapshot.resources.map((res) =>
      res.bookId === id ? { ...res, bookId: undefined } : res
    )
    writeSnapshot(snapshot)
  },

  async createNote(input: CreateNoteInput): Promise<LibraryNote> {
    await delay(60)
    const snapshot = readSnapshot()
    const newNote: LibraryNote = {
      ...input,
      id: generateId('note'),
      updatedAt: new Date().toISOString(),
    }
    snapshot.notes = [newNote, ...snapshot.notes]
    writeSnapshot(snapshot)
    return newNote
  },

  async updateNote(id: string, input: UpdateNoteInput): Promise<LibraryNote> {
    await delay(60)
    const snapshot = readSnapshot()
    const index = snapshot.notes.findIndex((n) => n.id === id)
    if (index === -1) {
      throw new Error('Note not found in local library.')
    }
    const updated: LibraryNote = {
      ...snapshot.notes[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    snapshot.notes[index] = updated
    writeSnapshot(snapshot)
    return updated
  },

  async removeNote(id: string): Promise<void> {
    await delay(60)
    const snapshot = readSnapshot()
    snapshot.notes = snapshot.notes.filter((n) => n.id !== id)
    writeSnapshot(snapshot)
  },

  async createResource(input: CreateResourceInput): Promise<LearningResource> {
    await delay(60)
    const snapshot = readSnapshot()
    const newResource: LearningResource = {
      ...input,
      id: generateId('res'),
      addedAt: new Date().toISOString(),
    }
    snapshot.resources = [newResource, ...snapshot.resources]
    writeSnapshot(snapshot)
    return newResource
  },

  async removeResource(id: string): Promise<void> {
    await delay(60)
    const snapshot = readSnapshot()
    snapshot.resources = snapshot.resources.filter((r) => r.id !== id)
    writeSnapshot(snapshot)
  },

  async resetDemoData(): Promise<LibrarySnapshot> {
    await delay(120)
    const seed = createSeedSnapshot()
    writeSnapshot(seed)
    return seed
  },
}
