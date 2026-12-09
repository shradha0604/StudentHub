/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { libraryApiService } from '../services/libraryApiService'
import { getLibraryService() } from '../services/getLibraryService()'

const getLibraryService = () =>
  localStorage.getItem('token') ? libraryApiService : getLibraryService()
import type {
  CreateBookInput,
  CreateNoteInput,
  CreateResourceInput,
  LearningResource,
  LibraryBook,
  LibraryNote,
  UpdateBookInput,
  UpdateNoteInput,
} from '../types/library'

interface LibraryContextType {
  books: LibraryBook[]
  notes: LibraryNote[]
  resources: LearningResource[]
  activeBookId: string | null
  setActiveBookId: (id: string | null) => void
  loading: boolean
  error: string | null
  isMockMode: boolean
  reloadLibrary: () => Promise<void>
  addBook: (input: CreateBookInput) => Promise<LibraryBook>
  updateBook: (id: string, input: UpdateBookInput) => Promise<LibraryBook>
  updateBookProgress: (id: string, pagesRead: number) => Promise<LibraryBook>
  deleteBook: (id: string) => Promise<void>
  addNote: (input: CreateNoteInput) => Promise<LibraryNote>
  updateNote: (id: string, input: UpdateNoteInput) => Promise<LibraryNote>
  togglePinNote: (id: string) => Promise<LibraryNote | undefined>
  deleteNote: (id: string) => Promise<void>
  addResource: (input: CreateResourceInput) => Promise<LearningResource>
  deleteResource: (id: string) => Promise<void>
  resetDemoLibrary: () => Promise<void>
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined)

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [books, setBooks] = useState<LibraryBook[]>([])
  const [notes, setNotes] = useState<LibraryNote[]>([])
  const [resources, setResources] = useState<LearningResource[]>([])
  const [activeBookId, setActiveBookId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reloadLibrary = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const snapshot = await getLibraryService().fetchLibrary()
      setBooks(snapshot.books)
      setNotes(snapshot.notes)
      setResources(snapshot.resources)
      setActiveBookId((prev) => {
        if (prev && snapshot.books.some((b) => b.id === prev)) return prev
        const firstReading = snapshot.books.find((b) => b.status === 'reading')
        return firstReading?.id ?? snapshot.books[0]?.id ?? null
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your personal library.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reloadLibrary()
  }, [reloadLibrary])

  const addBook = useCallback(async (input: CreateBookInput) => {
    const created = await getLibraryService().createBook(input)
    setBooks((prev) => [created, ...prev])
    setActiveBookId((prev) => prev ?? created.id)
    return created
  }, [])

  const updateBook = useCallback(async (id: string, input: UpdateBookInput) => {
    const updated = await getLibraryService().updateBook(id, input)
    setBooks((prev) => prev.map((book) => (book.id === id ? updated : book)))
    return updated
  }, [])

  const updateBookProgress = useCallback(
    async (id: string, pagesRead: number) => {
      return updateBook(id, { pagesRead })
    },
    [updateBook]
  )

  const deleteBook = useCallback(async (id: string) => {
    await getLibraryService().removeBook(id)
    setBooks((prev) => {
      const remaining = prev.filter((book) => book.id !== id)
      setActiveBookId((curr) => (curr === id ? remaining[0]?.id ?? null : curr))
      return remaining
    })
    setNotes((prev) =>
      prev.map((note) => (note.bookId === id ? { ...note, bookId: undefined } : note))
    )
    setResources((prev) =>
      prev.map((res) => (res.bookId === id ? { ...res, bookId: undefined } : res))
    )
  }, [])

  const addNote = useCallback(async (input: CreateNoteInput) => {
    const created = await getLibraryService().createNote(input)
    setNotes((prev) => [created, ...prev])
    return created
  }, [])

  const updateNote = useCallback(async (id: string, input: UpdateNoteInput) => {
    const updated = await getLibraryService().updateNote(id, input)
    setNotes((prev) => prev.map((note) => (note.id === id ? updated : note)))
    return updated
  }, [])

  const togglePinNote = useCallback(
    async (id: string) => {
      const target = notes.find((n) => n.id === id)
      if (!target) return undefined
      return updateNote(id, { pinned: !target.pinned })
    },
    [notes, updateNote]
  )

  const deleteNote = useCallback(async (id: string) => {
    await getLibraryService().removeNote(id)
    setNotes((prev) => prev.filter((note) => note.id !== id))
  }, [])

  const addResource = useCallback(async (input: CreateResourceInput) => {
    const created = await getLibraryService().createResource(input)
    setResources((prev) => [created, ...prev])
    return created
  }, [])

  const deleteResource = useCallback(async (id: string) => {
    await getLibraryService().removeResource(id)
    setResources((prev) => prev.filter((res) => res.id !== id))
  }, [])

  const resetDemoLibrary = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const snapshot = await getLibraryService().resetDemoData()
      setBooks(snapshot.books)
      setNotes(snapshot.notes)
      setResources(snapshot.resources)
      setActiveBookId(snapshot.books[0]?.id ?? null)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <LibraryContext.Provider
      value={{
        books,
        notes,
        resources,
        activeBookId,
        setActiveBookId,
        loading,
        error,
        isMockMode: !localStorage.getItem('token'),
        reloadLibrary,
        addBook,
        updateBook,
        updateBookProgress,
        deleteBook,
        addNote,
        updateNote,
        togglePinNote,
        deleteNote,
        addResource,
        deleteResource,
        resetDemoLibrary,
      }}
    >
      {children}
    </LibraryContext.Provider>
  )
}

export const useLibrary = (): LibraryContextType => {
  const context = useContext(LibraryContext)
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider')
  }
  return context
}
