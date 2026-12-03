import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Minus,
  Plus,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Loading } from '../components/ui/Loading'
import { useToast } from '../components/ui/Toast'
import { useLibrary } from '../context/LibraryContext'
import { calculateBookProgress } from '../services/libraryMockService'
import { ReadingStatusBadge } from '../components/library/BookSpineShelf'

const ReadingRoom: React.FC = () => {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const {
    books,
    notes,
    activeBookId,
    setActiveBookId,
    loading,
    updateBookProgress,
    addNote,
  } = useLibrary()

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) ?? books[0] ?? null,
    [books, activeBookId]
  )

  const [pageInput, setPageInput] = useState('0')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  useEffect(() => {
    if (activeBook) {
      setPageInput(String(activeBook.pagesRead))
    }
  }, [activeBook])

  const linkedNotes = useMemo(() => {
    if (!activeBook) return []
    return notes.filter((n) => n.bookId === activeBook.id)
  }, [notes, activeBook])

  const handleApplyPageUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBook) return
    const parsed = Number(pageInput)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > activeBook.totalPages) {
      showToast(`Enter a page number between 0 and ${activeBook.totalPages}.`)
      return
    }
    const updated = await updateBookProgress(activeBook.id, parsed)
    showToast(
      `Reading progress saved: ${updated.pagesRead}/${updated.totalPages} pages.`
    )
  }

  const handleStepPages = async (delta: number) => {
    if (!activeBook) return
    const next = Math.max(
      0,
      Math.min(activeBook.totalPages, activeBook.pagesRead + delta)
    )
    const updated = await updateBookProgress(activeBook.id, next)
    showToast(
      updated.status === 'completed'
        ? `Marked "${updated.title}" as completed!`
        : `Updated to page ${updated.pagesRead} of ${updated.totalPages}.`
    )
  }

  const handleSaveMarginalia = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBook || !noteContent.trim()) return

    setSavingNote(true)
    try {
      await addNote({
        title: noteTitle.trim() || `${activeBook.title} Reading Note`,
        content: noteContent.trim(),
        subject: activeBook.title,
        bookId: activeBook.id,
        tags: ['reading-room'],
        pinned: false,
      })
      setNoteTitle('')
      setNoteContent('')
      showToast(`Saved note for "${activeBook.title}".`)
    } finally {
      setSavingNote(false)
    }
  }

  if (loading) {
    return (
      <Card className="p-8">
        <Loading message="Preparing your quiet reading desk..." />
      </Card>
    )
  }

  if (!activeBook) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif text-text mb-1">
            Reading Room
          </h1>
          <p className="text-sm text-text-secondary font-sans">
            A calm, distraction-free environment to read publications and annotate texts.
          </p>
        </div>

        <EmptyState
          title="No Active Volume"
          description="Add a book or select a volume from your bookshelf to open it here in study view."
          actionLabel="Go to Bookshelf"
          onAction={() => navigate('/bookshelf')}
        />
      </div>
    )
  }

  const progress = calculateBookProgress(activeBook)

  return (
    <div className="space-y-6">
      {/* Header + Book Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif text-text mb-1">
            Reading Room
          </h1>
          <p className="text-sm text-text-secondary font-sans">
            A calm, distraction-free desk to track page progress and jot study notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="reading-room-book-select"
            className="text-xs font-sans font-semibold text-text-secondary whitespace-nowrap"
          >
            Active Volume:
          </label>
          <select
            id="reading-room-book-select"
            value={activeBook.id}
            onChange={(e) => setActiveBookId(e.target.value)}
            className="px-3 py-2 text-xs bg-card border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary"
          >
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title} ({book.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Reader Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Volume Reading Desk (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold text-accent uppercase tracking-wider font-mono bg-accent/10 px-2.5 py-0.5 rounded-[6px]">
                    {activeBook.code} &bull; {activeBook.category}
                  </span>
                  <ReadingStatusBadge status={activeBook.status} />
                </div>
                <h2 className="text-2xl font-serif font-bold text-text">
                  {activeBook.title}
                </h2>
                <p className="text-xs text-text-secondary font-sans">
                  by {activeBook.author}
                </p>
              </div>

              <div className="text-right font-sans">
                <p className="text-2xl font-serif font-bold text-primary">
                  {progress}%
                </p>
                <p className="text-[11px] text-text-secondary">
                  {activeBook.pagesRead} / {activeBook.totalPages} pages
                </p>
              </div>
            </div>

            {/* Progress Bar & Controls */}
            <div className="space-y-4">
              <div className="w-full bg-background rounded-full h-2 border border-border/60 overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-background/60 border border-border rounded-[10px] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={activeBook.pagesRead <= 0}
                    onClick={() => void handleStepPages(-10)}
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" /> 10 pp.
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={activeBook.pagesRead >= activeBook.totalPages}
                    onClick={() => void handleStepPages(10)}
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> 10 pp.
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={activeBook.status === 'completed'}
                    onClick={() =>
                      void updateBookProgress(activeBook.id, activeBook.totalPages)
                    }
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                  </Button>
                </div>

                <form
                  onSubmit={handleApplyPageUpdate}
                  className="flex items-center gap-2"
                >
                  <label
                    htmlFor="exact-page-input"
                    className="text-xs font-sans text-text-secondary"
                  >
                    Page:
                  </label>
                  <input
                    id="exact-page-input"
                    type="number"
                    min={0}
                    max={activeBook.totalPages}
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    className="w-20 px-2.5 py-1.5 text-xs bg-card border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    className="cursor-pointer"
                  >
                    Update
                  </Button>
                </form>
              </div>
            </div>

            {/* Volume Overview & Chapters */}
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <h3 className="font-serif font-bold text-sm text-text flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> Volume Synopsis
                </h3>
                <p className="text-sm text-text/80 font-sans leading-relaxed">
                  {activeBook.description}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-serif font-bold text-sm text-text">
                  Chapter &amp; Module Outline
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeBook.chapters.map((chapter, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-[8px] bg-background/60 border border-border/80 text-xs font-sans text-text/85"
                    >
                      {chapter}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Marginalia & Linked Notes (1/3) */}
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-serif flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Marginalia Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleSaveMarginalia} className="space-y-2.5">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note heading (optional)"
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary"
                />
                <textarea
                  rows={4}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={`Jot down a takeaway while reading ${activeBook.title}...`}
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary resize-y"
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={savingNote || !noteContent.trim()}
                  className="w-full cursor-pointer"
                >
                  {savingNote ? 'Saving Note...' : 'Save Note to Library'}
                </Button>
              </form>

              <div className="border-t border-border/70 pt-3 space-y-2.5">
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider font-sans">
                  Linked Notes ({linkedNotes.length})
                </p>
                {linkedNotes.length === 0 ? (
                  <p className="text-xs text-text-secondary italic font-sans">
                    No notes linked to this volume yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {linkedNotes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3 rounded-[8px] bg-background border border-border/80 space-y-1"
                      >
                        <p className="text-xs font-serif font-bold text-text">
                          {note.title}
                        </p>
                        <p className="text-[11px] text-text-secondary font-sans leading-relaxed">
                          {note.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ReadingRoom
