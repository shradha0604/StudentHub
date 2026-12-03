import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { calculateBookProgress } from '../../services/libraryMockService'
import type { LibraryBook, ReadingStatus } from '../../types/library'

const STATUS_LABELS: Record<ReadingStatus, string> = {
  not_started: 'Not Started',
  reading: 'Reading',
  completed: 'Completed',
}

const STATUS_STYLES: Record<ReadingStatus, string> = {
  not_started: 'bg-background text-text-secondary border-border',
  reading: 'bg-secondary/15 text-primary border-secondary/35',
  completed: 'bg-primary/15 text-primary border-primary/35',
}

export const ReadingStatusBadge: React.FC<{ status: ReadingStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-[10px] border text-[10px] font-sans font-semibold ${STATUS_STYLES[status]}`}
  >
    {STATUS_LABELS[status]}
  </span>
)

interface BookSpineShelfProps {
  books: LibraryBook[]
  heading?: string
  subtitle?: string
  shelfLabel?: string
  onUpdateProgress?: (bookId: string, pagesRead: number) => void
  onOpenInReadingRoom?: (bookId: string) => void
}

export const BookSpineShelf: React.FC<BookSpineShelfProps> = ({
  books,
  heading,
  subtitle,
  shelfLabel,
  onUpdateProgress,
  onOpenInReadingRoom,
}) => {
  const navigate = useNavigate()
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null)
  const [isBookOpen, setIsBookOpen] = useState(false)
  const [isPageFlipped, setIsPageFlipped] = useState(false)

  const selectedBook = books.find((b) => b.id === selectedBookId) ?? null

  const handleBookClick = (book: LibraryBook) => {
    setSelectedBookId(book.id)
    setIsPageFlipped(false)
    setIsBookOpen(false)
    setTimeout(() => {
      setIsBookOpen(true)
    }, 150)
  }

  const handleOpenReadingRoom = (bookId: string) => {
    setSelectedBookId(null)
    if (onOpenInReadingRoom) {
      onOpenInReadingRoom(bookId)
    } else {
      navigate('/reading-room')
    }
  }

  return (
    <div className="space-y-3">
      {heading && (
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif font-bold text-lg text-text">{heading}</h3>
          <span className="text-xs text-text-secondary font-medium">
            {subtitle ?? `${books.length} ${books.length === 1 ? 'volume' : 'volumes'} loaded`}
          </span>
        </div>
      )}

      {/* Wooden shelf layout */}
      <div className="bg-card border border-border p-6 pb-3 rounded-[10px] shadow-[0_2px_8px_-3px_rgba(139,94,60,0.06)] flex flex-col justify-end min-h-[225px] relative">
        {shelfLabel && (
          <div className="mb-4 text-[9px] font-bold text-accent uppercase tracking-wider font-mono">
            {shelfLabel}
          </div>
        )}

        {/* Stand / Books Area */}
        <div className="flex flex-wrap justify-center items-end px-2 sm:px-4 gap-3 sm:gap-4 flex-grow min-h-[148px]">
          {books.map((book) => {
            const progress = calculateBookProgress(book)
            return (
              <motion.button
                type="button"
                key={book.id}
                onClick={() => handleBookClick(book)}
                whileHover={{
                  y: -14,
                  rotate: 3,
                  boxShadow: '3px 6px 12px rgba(139, 94, 60, 0.2)',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                aria-label={`Open ${book.title} (${progress}% read)`}
                className={`group relative w-12 ${book.height} ${book.spineColor} border-r-4 border-black/10 border-t-2 rounded-t-[4px] shadow-[2px_-2px_6px_rgba(0,0,0,0.15)] flex flex-col justify-between items-center py-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary`}
              >
                {/* Bookmark ribbon for actively read volumes */}
                {book.status === 'reading' && (
                  <div className="absolute top-0 right-2 w-1.5 h-6 bg-accent border-b border-accent/80 rounded-b-sm" />
                )}

                {/* Hover Tooltip Info */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-text text-background text-[9px] px-2.5 py-1 rounded-[6px] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-md">
                  <p className="font-semibold">{book.title}</p>
                  <p className="opacity-75">
                    {progress}% read ({book.pagesRead}/{book.totalPages} pp.)
                  </p>
                </div>

                {/* Top Code index */}
                <span className="text-[7px] tracking-widest font-mono opacity-60">
                  {book.code.includes('-') ? book.code.split('-')[1] : book.code.slice(0, 4)}
                </span>

                {/* Spine Vertical Title */}
                <span
                  className="text-[9px] font-bold tracking-wider font-serif text-center uppercase truncate max-h-[110px] select-none"
                  style={{
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                  }}
                >
                  {book.title}
                </span>

                {/* Bottom separator stripe */}
                <div className="w-5 h-0.5 bg-current opacity-25" />
              </motion.button>
            )
          })}
        </div>

        {/* Wooden Shelf Base */}
        <div className="h-4.5 bg-[#C8A97E] border-t border-[#bfa277] rounded-[2px] shadow-[0_3px_5px_rgba(0,0,0,0.08)] relative mt-0.5">
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#8B5E3C]/25" />
          <div className="absolute inset-x-0 top-0.5 h-[1px] bg-white/20" />
        </div>
      </div>

      {/* 3D Hardcover Book Opening Modal */}
      <AnimatePresence>
        {selectedBook && (
          <div
            className="fixed inset-0 z-50 bg-text/40 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={selectedBook.title}
          >
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setSelectedBookId(null)}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotateY: 20 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              exit={{ scale: 0.9, opacity: 0, rotateY: 20 }}
              transition={{ duration: 0.4 }}
              className="relative w-full max-w-2xl md:aspect-[3/2] bg-[#FAF8F5] dark:bg-[#2B2723] rounded-[10px] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-border"
              style={{ perspective: '1500px' }}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedBookId(null)}
                className="absolute top-3 right-3 z-40 p-1.5 text-text/50 hover:text-text hover:bg-secondary/15 rounded-[10px] cursor-pointer"
                aria-label="Close Book"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Book Center Groove Spine (desktop) */}
              <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-2 bg-gradient-to-r from-black/15 via-black/30 to-black/15 z-20" />

              {/* LEFT PAGE */}
              <div className="flex-1 p-6 sm:p-8 md:pr-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border/30 bg-[#FAF8F5] dark:bg-[#2B2723] z-10 gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-accent uppercase tracking-wider font-sans">
                      {selectedBook.code} &bull; {selectedBook.category}
                    </span>
                    <ReadingStatusBadge status={selectedBook.status} />
                  </div>
                  <h2 className="text-2xl font-bold font-serif text-text leading-tight">
                    {selectedBook.title}
                  </h2>
                  <p className="text-xs font-sans text-text-secondary">
                    by {selectedBook.author}
                  </p>
                  <div className="h-0.5 bg-primary/25 w-16" />
                  <p className="text-xs text-text/70 font-sans leading-relaxed">
                    {selectedBook.description}
                  </p>
                </div>

                <div className="space-y-2.5 font-sans">
                  <div className="flex items-center justify-between text-xs text-text-secondary">
                    <span>Reading Progress</span>
                    <span className="font-semibold text-text">
                      {calculateBookProgress(selectedBook)}%
                    </span>
                  </div>
                  <div className="w-full bg-background rounded-full h-1.5 border border-border/60">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${calculateBookProgress(selectedBook)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-[10px] text-text-secondary">
                      {selectedBook.pagesRead} of {selectedBook.totalPages} pages read
                    </p>
                    {onUpdateProgress && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProgress(
                              selectedBook.id,
                              Math.max(0, selectedBook.pagesRead - 10)
                            )
                          }
                          disabled={selectedBook.pagesRead <= 0}
                          className="p-1 rounded border border-border bg-card text-text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                          aria-label="Decrease pages read by 10"
                          title="-10 pages"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProgress(
                              selectedBook.id,
                              Math.min(
                                selectedBook.totalPages,
                                selectedBook.pagesRead + 10
                              )
                            )
                          }
                          disabled={selectedBook.pagesRead >= selectedBook.totalPages}
                          className="p-1 rounded border border-border bg-card text-text-secondary hover:text-primary disabled:opacity-40 cursor-pointer"
                          aria-label="Increase pages read by 10"
                          title="+10 pages"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT PAGE */}
              <div className="flex-1 p-6 sm:p-8 md:pl-10 flex flex-col justify-between relative bg-[#F5F1EB] dark:bg-[#25211D] z-10 gap-5">
                {!isPageFlipped ? (
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-xs text-text border-b border-border/40 pb-1.5">
                      Syllabus Outline
                    </h4>
                    <div className="space-y-2 text-[11px] text-text/75 leading-relaxed font-sans">
                      {selectedBook.chapters.length > 0 ? (
                        selectedBook.chapters.map((chapter, idx) => (
                          <p key={idx}>&bull; {chapter}</p>
                        ))
                      ) : (
                        <p className="text-text-secondary italic">
                          No chapter outline recorded for this volume yet.
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h4 className="font-serif font-bold text-sm text-text border-b border-border/40 pb-1.5">
                      Study Workspace
                    </h4>
                    <p className="text-xs text-text/70 font-sans leading-relaxed">
                      Open this volume in the Reading Room to track page-by-page progress and record marginalia notes.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full flex items-center justify-center gap-1.5 text-xs cursor-pointer"
                      onClick={() => handleOpenReadingRoom(selectedBook.id)}
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Open in Reading Room
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between mt-auto z-20 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsPageFlipped(!isPageFlipped)}
                    className="text-[10px] font-bold text-primary hover:text-primary/80 flex items-center gap-1 font-sans cursor-pointer focus:outline-none"
                  >
                    {isPageFlipped ? 'Syllabus Outline' : 'Study Workspace'}{' '}
                    <ChevronRight
                      className={`w-3 h-3 transition-transform ${
                        isPageFlipped ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <span className="text-[9px] text-text/45 font-mono">
                    {isPageFlipped ? 'Page 3' : 'Page 2'}
                  </span>
                </div>
              </div>

              {/* 3D HARDCOVER COVER FLIP OVERLAY (desktop) */}
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: isBookOpen ? -180 : 0 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                className="hidden md:block absolute top-0 bottom-0 right-0 w-1/2 origin-left z-30 shadow-2xl overflow-hidden pointer-events-none"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  borderTopRightRadius: '10px',
                  borderBottomRightRadius: '10px',
                }}
              >
                <div
                  className={`absolute inset-0 ${selectedBook.spineColor} p-8 flex flex-col justify-between border-l-8 border-black/20`}
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(0deg)',
                  }}
                >
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono tracking-widest opacity-70 uppercase">
                      {selectedBook.code}
                    </span>
                    <h3 className="text-2xl font-serif font-bold leading-tight mt-6">
                      {selectedBook.title}
                    </h3>
                    <div className="w-16 h-0.5 bg-[#C8A97E]/60 mt-4" />
                  </div>
                  <div className="flex items-center justify-between text-[9px] font-sans font-bold opacity-60 uppercase tracking-widest border-t border-white/10 pt-4">
                    <span>StudentHub Library</span>
                    <span>Opening volume</span>
                  </div>
                </div>

                <div
                  className="absolute inset-0 bg-[#FAF8F5] dark:bg-[#2B2723] p-8 border-r border-border/30 flex flex-col justify-between"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="space-y-4">
                    <span className="text-[10px] font-mono tracking-widest text-text/40 uppercase">
                      Internal Ledger Index
                    </span>
                    <h3 className="text-xl font-serif font-bold text-text leading-tight mt-4">
                      Volume Documentation
                    </h3>
                    <div className="h-px bg-border/40 w-full my-4" />
                    <p className="text-[10px] text-text/50 font-sans leading-relaxed">
                      Personal catalog entry for {selectedBook.title}. Progress and notes stay synchronized across your library dashboard and reading room.
                    </p>
                  </div>
                  <div className="text-[9px] text-text/40 font-mono">
                    Inside Front Cover
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
