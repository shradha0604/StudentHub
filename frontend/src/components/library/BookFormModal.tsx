import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '../ui/Button'
import { SPINE_THEMES, deriveReadingStatus } from '../../services/libraryMockService'
import type { CreateBookInput, LibraryBook, ReadingStatus } from '../../types/library'

interface BookFormModalProps {
  isOpen: boolean
  initialBook?: LibraryBook | null
  onClose: () => void
  onSubmit: (values: CreateBookInput) => Promise<void>
}

const SPINE_HEIGHTS = ['h-[128px]', 'h-[135px]', 'h-[140px]', 'h-[145px]']

export const BookFormModal: React.FC<BookFormModalProps> = ({
  isOpen,
  initialBook,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [code, setCode] = useState('')
  const [category, setCategory] = useState('Systems')
  const [totalPages, setTotalPages] = useState('320')
  const [pagesRead, setPagesRead] = useState('0')
  const [status, setStatus] = useState<ReadingStatus>('not_started')
  const [spineColor, setSpineColor] = useState(SPINE_THEMES[0].className)
  const [description, setDescription] = useState('')
  const [chaptersText, setChaptersText] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    if (initialBook) {
      setTitle(initialBook.title)
      setAuthor(initialBook.author)
      setCode(initialBook.code)
      setCategory(initialBook.category)
      setTotalPages(String(initialBook.totalPages))
      setPagesRead(String(initialBook.pagesRead))
      setStatus(initialBook.status)
      setSpineColor(initialBook.spineColor)
      setDescription(initialBook.description)
      setChaptersText(initialBook.chapters.join('\n'))
    } else {
      setTitle('')
      setAuthor('')
      setCode('')
      setCategory('Systems')
      setTotalPages('320')
      setPagesRead('0')
      setStatus('not_started')
      setSpineColor(SPINE_THEMES[0].className)
      setDescription('')
      setChaptersText('')
    }
    setError('')
  }, [isOpen, initialBook])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedTitle = title.trim()
    const trimmedAuthor = author.trim() || 'Self-Cataloged'
    const trimmedCode = code.trim() || 'LIB-101'
    const parsedTotal = Number(totalPages)
    const parsedRead = Number(pagesRead)

    if (!trimmedTitle) {
      setError('Please enter a book title.')
      return
    }
    if (!Number.isFinite(parsedTotal) || parsedTotal < 1) {
      setError('Total pages must be at least 1.')
      return
    }
    if (!Number.isFinite(parsedRead) || parsedRead < 0 || parsedRead > parsedTotal) {
      setError(`Pages read must be between 0 and ${parsedTotal}.`)
      return
    }

    const chapters = chaptersText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const resolvedHeight =
      initialBook?.height ??
      SPINE_HEIGHTS[trimmedTitle.length % SPINE_HEIGHTS.length]

    setSubmitting(true)
    try {
      await onSubmit({
        title: trimmedTitle,
        author: trimmedAuthor,
        code: trimmedCode,
        category: category.trim() || 'General',
        totalPages: Math.round(parsedTotal),
        pagesRead: Math.round(parsedRead),
        status: deriveReadingStatus(parsedRead, parsedTotal, status),
        spineColor,
        height: resolvedHeight,
        description:
          description.trim() ||
          `Personal study volume for ${trimmedTitle} (${trimmedCode}).`,
        chapters:
          chapters.length > 0
            ? chapters
            : ['Module 1: Foundations', 'Module 2: Core Concepts'],
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save book.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={initialBook ? 'Edit Book' : 'Add Book to Library'}
        >
          <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg bg-card border border-border rounded-[10px] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-serif font-bold text-lg text-text">
                  {initialBook ? 'Edit Catalog Volume' : 'Add Book to Library'}
                </h2>
                <p className="text-xs text-text-secondary font-sans">
                  Record volume details and track your reading progress.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-[8px] text-text-secondary hover:text-text hover:bg-background cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto font-sans">
              {error && (
                <div className="p-3 rounded-[8px] border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Book Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Distributed Systems"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Course Code
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS-412"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Author
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Maarten van Steen"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Subject / Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Systems, Algorithms"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Total Pages *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Pages Read
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pagesRead}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setPagesRead(e.target.value)
                      const total = Number(totalPages) || 1
                      if (val >= total) setStatus('completed')
                      else if (val > 0) setStatus('reading')
                      else setStatus('not_started')
                    }}
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Reading Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => {
                      const next = e.target.value as ReadingStatus
                      setStatus(next)
                      if (next === 'completed') setPagesRead(totalPages)
                      else if (next === 'not_started') setPagesRead('0')
                    }}
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="reading">Reading</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-text">
                  Spine Binding Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {SPINE_THEMES.map((theme) => {
                    const active = spineColor === theme.className
                    return (
                      <button
                        type="button"
                        key={theme.id}
                        onClick={() => setSpineColor(theme.className)}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium border transition-all cursor-pointer ${theme.className} ${
                          active
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-card'
                            : 'opacity-80 hover:opacity-100 border-transparent'
                        }`}
                      >
                        {theme.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-text">
                  Synopsis / Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief note about what this volume covers..."
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-text">
                  Chapters / Modules (one per line, optional)
                </label>
                <textarea
                  rows={3}
                  value={chaptersText}
                  onChange={(e) => setChaptersText(e.target.value)}
                  placeholder={'Module 1: Introduction\nModule 2: Core Architectures'}
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={submitting}
                  className="cursor-pointer"
                >
                  {submitting
                    ? 'Saving...'
                    : initialBook
                      ? 'Save Changes'
                      : 'Add Volume'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
