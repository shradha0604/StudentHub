import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  Edit3,
  Pin,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { useToast } from '../ui/Toast'
import { useLibrary } from '../../context/LibraryContext'
import { useSearch } from '../../context/SearchContext'
import type { LibraryNote } from '../../types/library'

export const NotesSection: React.FC = () => {
  const { showToast } = useToast()
  const { searchQuery: globalSearch } = useSearch()
  const { books, notes, addNote, updateNote, togglePinNote, deleteNote } =
    useLibrary()

  const [localSearch, setLocalSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [pinnedOnly, setPinnedOnly] = useState(false)

  // Modal / viewer state
  const [formOpen, setFormOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<LibraryNote | null>(null)
  const [viewingNote, setViewingNote] = useState<LibraryNote | null>(null)

  // Form fields
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [bookId, setBookId] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [content, setContent] = useState('')
  const [pinned, setPinned] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(notes.map((n) => n.subject))).sort()
    return ['all', ...unique]
  }, [notes])

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase()

  const filteredNotes = useMemo(() => {
    const list = notes.filter((note) => {
      if (pinnedOnly && !note.pinned) return false
      if (subjectFilter !== 'all' && note.subject !== subjectFilter) return false
      if (!combinedQuery) return true
      return (
        note.title.toLowerCase().includes(combinedQuery) ||
        note.content.toLowerCase().includes(combinedQuery) ||
        note.subject.toLowerCase().includes(combinedQuery) ||
        note.tags.some((t) => t.toLowerCase().includes(combinedQuery))
      )
    })

    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }, [notes, pinnedOnly, subjectFilter, combinedQuery])

  useEffect(() => {
    if (!formOpen && !viewingNote) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFormOpen(false)
        setViewingNote(null)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [formOpen, viewingNote])

  const openCreateForm = () => {
    setEditingNote(null)
    setTitle('')
    setSubject(books[0]?.title ?? 'General Study')
    setBookId('')
    setTagsText('')
    setContent('')
    setPinned(false)
    setFormError('')
    setFormOpen(true)
  }

  const openEditForm = (note: LibraryNote) => {
    setEditingNote(note)
    setTitle(note.title)
    setSubject(note.subject)
    setBookId(note.bookId ?? '')
    setTagsText(note.tags.join(', '))
    setContent(note.content)
    setPinned(note.pinned)
    setFormError('')
    setViewingNote(null)
    setFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!title.trim()) {
      setFormError('Please enter a note title.')
      return
    }
    if (!content.trim()) {
      setFormError('Please add note content before saving.')
      return
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

    const payload = {
      title: title.trim(),
      subject: subject.trim() || 'General',
      bookId: bookId || undefined,
      tags,
      content: content.trim(),
      pinned,
    }

    setSaving(true)
    try {
      if (editingNote) {
        await updateNote(editingNote.id, payload)
        showToast(`Updated note "${payload.title}".`)
      } else {
        await addNote(payload)
        showToast(`Saved note "${payload.title}".`)
      }
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save note.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (note: LibraryNote) => {
    await deleteNote(note.id)
    if (viewingNote?.id === note.id) setViewingNote(null)
    showToast(`Deleted note "${note.title}".`)
  }

  const handleTogglePin = async (note: LibraryNote) => {
    const updated = await togglePinNote(note.id)
    if (updated) {
      showToast(updated.pinned ? `Pinned "${updated.title}".` : `Unpinned "${updated.title}".`)
    }
  }

  const getBookTitle = (id?: string) =>
    books.find((b) => b.id === id)?.title ?? null

  return (
    <section className="space-y-4" aria-label="Study Notes">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-text">Study Notes</h2>
          <p className="text-xs text-text-secondary font-sans">
            Create, organize, pin, and revisit study notes linked to your library volumes.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={openCreateForm}
          className="flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New Note
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card border border-border rounded-[10px] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter notes by subject"
            className="px-3 py-1.5 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'all' ? 'All Subjects' : sub}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setPinnedOnly((prev) => !prev)}
            className={`px-3 py-1.5 rounded-[8px] text-xs font-sans inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              pinnedOnly
                ? 'bg-primary text-white font-semibold'
                : 'bg-background border border-border text-text-secondary hover:text-text'
            }`}
          >
            <Pin className="w-3 h-3" /> Pinned Only
          </button>
        </div>

        <div className="relative flex items-center min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search notes or tags..."
            aria-label="Search study notes"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary placeholder:text-text-secondary/70"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          title={
            notes.length === 0
              ? 'No study notes written yet.'
              : 'No matching notes found.'
          }
          description={
            notes.length === 0
              ? 'Capture lecture takeaways, key definitions, or book annotations in your personal library notebook.'
              : 'Try adjusting your subject filter or search keywords.'
          }
          actionLabel={notes.length === 0 ? 'Create First Note' : 'Clear Note Filters'}
          onAction={() => {
            if (notes.length === 0) {
              openCreateForm()
            } else {
              setLocalSearch('')
              setSubjectFilter('all')
              setPinnedOnly(false)
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => {
            const linkedTitle = getBookTitle(note.bookId)
            return (
              <Card
                key={note.id}
                className="p-5 flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider font-sans bg-secondary/15 px-2 py-0.5 rounded-[6px]">
                        {note.subject}
                      </span>
                      {linkedTitle && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-text-secondary bg-background border border-border px-2 py-0.5 rounded-[6px] font-sans">
                          <BookOpen className="w-2.5 h-2.5" /> {linkedTitle}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(note)}
                        className={`p-1.5 rounded-[6px] transition-colors cursor-pointer ${
                          note.pinned
                            ? 'text-primary bg-secondary/20'
                            : 'text-text-secondary hover:text-primary hover:bg-background'
                        }`}
                        title={note.pinned ? 'Unpin note' : 'Pin note'}
                        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(note)}
                        className="p-1.5 rounded-[6px] text-text-secondary hover:text-primary hover:bg-background transition-colors cursor-pointer"
                        title="Edit note"
                        aria-label={`Edit ${note.title}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note)}
                        className="p-1.5 rounded-[6px] text-text-secondary hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Delete note"
                        aria-label={`Delete ${note.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewingNote(note)}
                    className="text-left w-full group cursor-pointer focus:outline-none"
                  >
                    <h3 className="font-serif font-bold text-base text-text group-hover:text-primary transition-colors leading-snug">
                      {note.title}
                    </h3>
                    <p className="text-xs text-text/75 font-sans leading-relaxed mt-1.5 line-clamp-3">
                      {note.content}
                    </p>
                  </button>
                </div>

                <div className="pt-2.5 border-t border-border/60 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-[10px] font-sans text-text-secondary bg-background border border-border/80 px-2 py-0.5 rounded-[6px]"
                      >
                        <Tag className="w-2.5 h-2.5" /> {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingNote(note)}
                    className="text-[11px] font-semibold text-primary hover:underline font-sans cursor-pointer"
                  >
                    Read Note
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Note Viewer Modal */}
      <AnimatePresence>
        {viewingNote && (
          <div
            className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={viewingNote.title}
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setViewingNote(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-lg bg-card border border-border rounded-[10px] shadow-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider font-sans">
                    {viewingNote.subject}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-text mt-0.5">
                    {viewingNote.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingNote(null)}
                  className="p-1.5 rounded-[8px] text-text-secondary hover:text-text hover:bg-background cursor-pointer"
                  aria-label="Close note"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-text/85 font-sans leading-relaxed whitespace-pre-wrap">
                  {viewingNote.content}
                </p>
                {viewingNote.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
                    {viewingNote.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] text-text-secondary bg-background border border-border px-2 py-0.5 rounded-[6px]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="px-6 py-3 bg-background/50 border-t border-border flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditForm(viewingNote)}
                  className="cursor-pointer"
                >
                  Edit Note
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setViewingNote(null)}
                  className="cursor-pointer"
                >
                  Done
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create / Edit Note Modal */}
      <AnimatePresence>
        {formOpen && (
          <div
            className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={editingNote ? 'Edit Note' : 'Create Study Note'}
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setFormOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-lg bg-card border border-border rounded-[10px] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h3 className="font-serif font-bold text-lg text-text">
                  {editingNote ? 'Edit Study Note' : 'New Study Note'}
                </h3>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="p-1.5 rounded-[8px] text-text-secondary hover:text-text hover:bg-background cursor-pointer"
                  aria-label="Close note form"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto font-sans">
                {formError && (
                  <div className="p-3 rounded-[8px] border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Note Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Deadlock Prevention Strategies"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-text">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Operating Systems"
                      className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-text">
                      Linked Book (optional)
                    </label>
                    <select
                      value={bookId}
                      onChange={(e) => setBookId(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    >
                      <option value="">None</option>
                      {books.map((book) => (
                        <option key={book.id} value={book.id}>
                          {book.title} ({book.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="e.g. midterm, chapter-4, definitions"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Notes Content *
                  </label>
                  <textarea
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your study summary, key theorems, or marginalia..."
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary resize-y leading-relaxed"
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-text cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Pin note to top of study notes</span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-border">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormOpen(false)}
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={saving}
                    className="cursor-pointer"
                  >
                    {saving ? 'Saving...' : editingNote ? 'Save Note' : 'Create Note'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
