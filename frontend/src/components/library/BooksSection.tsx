import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Edit3,
  Minus,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { useToast } from '../ui/Toast'
import { useLibrary } from '../../context/LibraryContext'
import { useSearch } from '../../context/SearchContext'
import { calculateBookProgress } from '../../services/libraryMockService'
import type { CreateBookInput, LibraryBook, ReadingStatus } from '../../types/library'
import { ReadingStatusBadge } from './BookSpineShelf'
import { BookFormModal } from './BookFormModal'

type StatusFilter = 'all' | ReadingStatus

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All Volumes' },
  { value: 'reading', label: 'Currently Reading' },
  { value: 'not_started', label: 'Not Started' },
  { value: 'completed', label: 'Completed' },
]

interface BooksSectionProps {
  compact?: boolean
}

export const BooksSection: React.FC<BooksSectionProps> = ({ compact = false }) => {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { searchQuery: globalSearch } = useSearch()
  const {
    books,
    addBook,
    updateBook,
    updateBookProgress,
    deleteBook,
    setActiveBookId,
  } = useLibrary()

  const [localSearch, setLocalSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBook, setEditingBook] = useState<LibraryBook | null>(null)

  const categories = useMemo(() => {
    const unique = Array.from(new Set(books.map((b) => b.category))).sort()
    return ['all', ...unique]
  }, [books])

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase()

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      if (statusFilter !== 'all' && book.status !== statusFilter) return false
      if (categoryFilter !== 'all' && book.category !== categoryFilter) return false
      if (!combinedQuery) return true
      return (
        book.title.toLowerCase().includes(combinedQuery) ||
        book.author.toLowerCase().includes(combinedQuery) ||
        book.code.toLowerCase().includes(combinedQuery) ||
        book.category.toLowerCase().includes(combinedQuery)
      )
    })
  }, [books, statusFilter, categoryFilter, combinedQuery])

  const handleOpenAdd = () => {
    setEditingBook(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (book: LibraryBook) => {
    setEditingBook(book)
    setModalOpen(true)
  }

  const handleSaveBook = async (values: CreateBookInput) => {
    if (editingBook) {
      await updateBook(editingBook.id, values)
      showToast(`Updated "${values.title}" in your library.`)
    } else {
      await addBook(values)
      showToast(`Added "${values.title}" to your personal library.`)
    }
  }

  const handleDeleteBook = async (book: LibraryBook) => {
    await deleteBook(book.id)
    showToast(`Removed "${book.title}" from your catalog.`)
  }

  const handleStepProgress = async (book: LibraryBook, delta: number) => {
    const nextPages = Math.max(0, Math.min(book.totalPages, book.pagesRead + delta))
    const updated = await updateBookProgress(book.id, nextPages)
    if (updated.status === 'completed' && book.status !== 'completed') {
      showToast(`Completed "${book.title}"!`)
    } else {
      showToast(`Progress saved: ${updated.pagesRead}/${updated.totalPages} pages.`)
    }
  }

  const handleOpenReader = (bookId: string) => {
    setActiveBookId(bookId)
    navigate('/reading-room')
  }

  return (
    <section className="space-y-4" aria-label="Book Library">
      {/* Header & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-text">Book Catalog</h2>
          <p className="text-xs text-text-secondary font-sans">
            Manage textbooks, track pages read, and organize volumes by reading status.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Book
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card border border-border rounded-[10px] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white font-semibold'
                    : 'text-text-secondary hover:text-text hover:bg-background font-medium'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter books by category"
            className="px-3 py-1.5 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Subjects' : cat}
              </option>
            ))}
          </select>

          <div className="relative flex items-center min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter books by title or code..."
              aria-label="Filter books"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary placeholder:text-text-secondary/70"
            />
          </div>
        </div>
      </div>

      {/* Book Grid or Empty State */}
      {filteredBooks.length === 0 ? (
        <EmptyState
          title={
            books.length === 0
              ? 'Your personal bookshelf is empty.'
              : 'No books match your current filter.'
          }
          description={
            books.length === 0
              ? 'Add your first textbook or reference volume to begin tracking your reading progress.'
              : 'Try clearing your search or switching to another reading status filter.'
          }
          actionLabel={books.length === 0 ? 'Add First Book' : 'Reset Filters'}
          onAction={() => {
            if (books.length === 0) {
              handleOpenAdd()
            } else {
              setLocalSearch('')
              setStatusFilter('all')
              setCategoryFilter('all')
            }
          }}
        />
      ) : (
        <div
          className={`grid grid-cols-1 ${
            compact ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
          } gap-4`}
        >
          {filteredBooks.map((book) => {
            const progress = calculateBookProgress(book)
            return (
              <Card
                key={book.id}
                className="p-5 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-accent uppercase tracking-wider font-mono bg-accent/10 px-2 py-0.5 rounded-[6px]">
                        {book.code}
                      </span>
                      <span className="text-[10px] text-text-secondary font-sans">
                        {book.category}
                      </span>
                    </div>
                    <ReadingStatusBadge status={book.status} />
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-base text-text leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs text-text-secondary font-sans mt-0.5">
                      {book.author}
                    </p>
                  </div>

                  <p className="text-xs text-text/70 font-sans leading-relaxed line-clamp-2">
                    {book.description}
                  </p>
                </div>

                {/* Progress & Quick Actions */}
                <div className="space-y-3 pt-2 border-t border-border/60">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-sans">
                      <span className="text-text-secondary">
                        {book.pagesRead} / {book.totalPages} pages
                      </span>
                      <span className="font-semibold text-text">{progress}%</span>
                    </div>
                    <div className="w-full bg-background rounded-full h-1.5 border border-border/60 overflow-hidden">
                      <div
                        className="bg-primary h-full rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStepProgress(book, -10)}
                        disabled={book.pagesRead <= 0}
                        className="px-2 py-1 rounded-[6px] border border-border bg-background text-[11px] font-sans text-text-secondary hover:text-primary disabled:opacity-40 cursor-pointer flex items-center gap-0.5"
                        title="Subtract 10 pages"
                        aria-label={`Decrease progress for ${book.title}`}
                      >
                        <Minus className="w-3 h-3" /> 10
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepProgress(book, 10)}
                        disabled={book.pagesRead >= book.totalPages}
                        className="px-2 py-1 rounded-[6px] border border-border bg-background text-[11px] font-sans text-text-secondary hover:text-primary disabled:opacity-40 cursor-pointer flex items-center gap-0.5"
                        title="Add 10 pages"
                        aria-label={`Increase progress for ${book.title}`}
                      >
                        <Plus className="w-3 h-3" /> 10
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenReader(book.id)}
                        className="p-1.5 rounded-[6px] text-text-secondary hover:text-primary hover:bg-secondary/15 transition-colors cursor-pointer"
                        title="Open in Reading Room"
                        aria-label={`Open ${book.title} in Reading Room`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(book)}
                        className="p-1.5 rounded-[6px] text-text-secondary hover:text-primary hover:bg-secondary/15 transition-colors cursor-pointer"
                        title="Edit book"
                        aria-label={`Edit ${book.title}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(book)}
                        className="p-1.5 rounded-[6px] text-text-secondary hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Remove book"
                        aria-label={`Remove ${book.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <BookFormModal
        isOpen={modalOpen}
        initialBook={editingBook}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveBook}
      />
    </section>
  )
}
