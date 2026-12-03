import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  ExternalLink,
  FileText,
  FolderOpen,
  Link as LinkIcon,
  Plus,
  Search,
  Trash2,
  Video,
  X,
} from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { useToast } from '../ui/Toast'
import { useLibrary } from '../../context/LibraryContext'
import { useSearch } from '../../context/SearchContext'
import { RESOURCE_CATEGORIES } from '../../services/libraryMockService'
import type { LearningResource, ResourceCategory } from '../../types/library'

const CATEGORY_ICONS: Record<ResourceCategory, React.FC<{ className?: string }>> = {
  'Lecture Notes': FileText,
  'Research Paper': BookOpen,
  'Video Lecture': Video,
  'Reference Link': LinkIcon,
  'Study Guide': FolderOpen,
}

export const ResourcesSection: React.FC = () => {
  const { showToast } = useToast()
  const { searchQuery: globalSearch } = useSearch()
  const { books, resources, addResource, deleteResource } = useLibrary()

  const [selectedCategory, setSelectedCategory] = useState<'all' | ResourceCategory>('all')
  const [localSearch, setLocalSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [viewingResource, setViewingResource] = useState<LearningResource | null>(null)

  // Form fields
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ResourceCategory>('Lecture Notes')
  const [subject, setSubject] = useState('')
  const [format, setFormat] = useState('PDF')
  const [url, setUrl] = useState('')
  const [bookId, setBookId] = useState('')
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase()

  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      if (selectedCategory !== 'all' && res.category !== selectedCategory) return false
      if (!combinedQuery) return true
      return (
        res.title.toLowerCase().includes(combinedQuery) ||
        res.subject.toLowerCase().includes(combinedQuery) ||
        res.category.toLowerCase().includes(combinedQuery) ||
        res.description.toLowerCase().includes(combinedQuery)
      )
    })
  }, [resources, selectedCategory, combinedQuery])

  useEffect(() => {
    if (!formOpen && !viewingResource) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFormOpen(false)
        setViewingResource(null)
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [formOpen, viewingResource])

  const openAddModal = () => {
    setTitle('')
    setCategory('Lecture Notes')
    setSubject(books[0]?.title ?? 'General Study')
    setFormat('PDF')
    setUrl('')
    setBookId('')
    setDescription('')
    setFormError('')
    setFormOpen(true)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!title.trim()) {
      setFormError('Please enter a resource title.')
      return
    }
    const trimmedUrl = url.trim()
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setFormError('Reference URLs should start with http:// or https://')
      return
    }

    setSaving(true)
    try {
      const created = await addResource({
        title: title.trim(),
        category,
        subject: subject.trim() || 'General',
        format: format.trim() || 'Document',
        url: trimmedUrl || undefined,
        bookId: bookId || undefined,
        description:
          description.trim() || `${category} resource for ${subject.trim() || 'study'}.`,
      })
      showToast(`Added "${created.title}" to learning resources.`)
      setFormOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save resource.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (res: LearningResource) => {
    await deleteResource(res.id)
    if (viewingResource?.id === res.id) setViewingResource(null)
    showToast(`Removed "${res.title}" from resources.`)
  }

  const getBookTitle = (id?: string) =>
    books.find((b) => b.id === id)?.title ?? null

  return (
    <section className="space-y-4" aria-label="Learning Resources">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-text">
            Learning Resources
          </h2>
          <p className="text-xs text-text-secondary font-sans">
            Organize lecture decks, papers, reference links, and study guides by category.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={openAddModal}
          className="flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Resource
        </Button>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-card border border-border rounded-[10px] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-primary text-white font-semibold'
                : 'text-text-secondary hover:text-text hover:bg-background font-medium'
            }`}
          >
            All Categories
          </button>
          {RESOURCE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white font-semibold'
                    : 'text-text-secondary hover:text-text hover:bg-background font-medium'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <div className="relative flex items-center min-w-[210px]">
          <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search resources..."
            aria-label="Search learning resources"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-[8px] text-text font-sans focus:outline-none focus:border-primary placeholder:text-text-secondary/70"
          />
        </div>
      </div>

      {/* Resource List */}
      {filteredResources.length === 0 ? (
        <EmptyState
          title={
            resources.length === 0
              ? 'No learning resources saved yet.'
              : 'No matching resources found.'
          }
          description={
            resources.length === 0
              ? 'Save lecture slides, papers, or reference links to keep all study materials in one quiet shelf.'
              : 'Try selecting another category or clearing your search.'
          }
          actionLabel={resources.length === 0 ? 'Add Resource' : 'Show All Resources'}
          onAction={() => {
            if (resources.length === 0) {
              openAddModal()
            } else {
              setSelectedCategory('all')
              setLocalSearch('')
            }
          }}
        />
      ) : (
        <Card className="divide-y divide-border/70">
          {filteredResources.map((res) => {
            const CategoryIcon = CATEGORY_ICONS[res.category]
            const linkedBook = getBookTitle(res.bookId)
            return (
              <div
                key={res.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-background/40 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-[8px] bg-secondary/15 text-primary flex-shrink-0 mt-0.5">
                    <CategoryIcon className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold text-accent uppercase tracking-wider font-sans">
                        {res.category}
                      </span>
                      <span className="text-[10px] text-text-secondary font-sans">
                        &bull; {res.subject}
                      </span>
                      {linkedBook && (
                        <span className="text-[10px] text-text-secondary bg-background border border-border px-2 py-0.5 rounded-[6px]">
                          {linkedBook}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-sm text-text leading-snug">
                      {res.title}
                    </h3>
                    <p className="text-xs text-text-secondary font-sans leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <span className="text-[10px] font-semibold text-text-secondary border border-border px-2.5 py-1 rounded-[8px] bg-background">
                    {res.format}
                  </span>
                  {res.url ? (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] border border-border bg-card text-xs font-medium text-primary hover:bg-secondary/15 transition-colors"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewingResource(res)}
                      className="px-2.5 py-1 rounded-[8px] border border-border bg-card text-xs font-medium text-primary hover:bg-secondary/15 transition-colors cursor-pointer"
                    >
                      Details
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(res)}
                    className="p-1.5 rounded-[8px] text-text-secondary hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    title="Remove resource"
                    aria-label={`Remove ${res.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </Card>
      )}

      {/* Resource Detail Modal */}
      <AnimatePresence>
        {viewingResource && (
          <div
            className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={viewingResource.title}
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setViewingResource(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-md bg-card border border-border rounded-[10px] shadow-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-border flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-accent uppercase tracking-wider font-sans">
                    {viewingResource.category} &bull; {viewingResource.format}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-text mt-0.5">
                    {viewingResource.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingResource(null)}
                  className="p-1.5 rounded-[8px] text-text-secondary hover:text-text hover:bg-background cursor-pointer"
                  aria-label="Close resource details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-3 font-sans">
                <p className="text-xs text-text-secondary">
                  Subject: <span className="font-semibold text-text">{viewingResource.subject}</span>
                </p>
                <p className="text-sm text-text/85 leading-relaxed">
                  {viewingResource.description}
                </p>
                <p className="text-[11px] text-text-secondary italic border-t border-border/60 pt-3">
                  Local catalog entry — file attachments will link to server storage once backend resource endpoints are connected.
                </p>
              </div>
              <div className="px-6 py-3 bg-background/50 border-t border-border flex justify-end">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setViewingResource(null)}
                  className="cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Resource Modal */}
      <AnimatePresence>
        {formOpen && (
          <div
            className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Add Learning Resource"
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
                  Add Learning Resource
                </h3>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="p-1.5 rounded-[8px] text-text-secondary hover:text-text hover:bg-background cursor-pointer"
                  aria-label="Close resource form"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto font-sans">
                {formError && (
                  <div className="p-3 rounded-[8px] border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Resource Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Week 5 Distributed Consensus Slides"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-text">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                      className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                    >
                      {RESOURCE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-text">
                      Format / Label
                    </label>
                    <input
                      type="text"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      placeholder="e.g. PDF · 1.2 MB or Link"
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
                    Reference URL (optional)
                  </label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Summary / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What does this resource cover?"
                    className="w-full px-3 py-2 text-xs bg-background border border-border rounded-[8px] text-text focus:outline-none focus:border-primary resize-none"
                  />
                </div>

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
                    {saving ? 'Adding...' : 'Add Resource'}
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
