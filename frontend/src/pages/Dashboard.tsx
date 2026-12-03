import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  Calendar as CalendarIcon,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Cpu,
  FileCode,
  FileText,
  Flame,
  FolderOpen,
  History,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Loading } from '../components/ui/Loading'
import { QuillMascot } from '../components/ui/QuillMascot'
import { useToast } from '../components/ui/Toast'
import { useAuth } from '../context/AuthContext'
import { useLibrary } from '../context/LibraryContext'
import { useSearch } from '../context/SearchContext'
import { getDashboardStats } from '../services/api'
import { calculateBookProgress } from '../services/libraryMockService'
import { BookSpineShelf, ReadingStatusBadge } from '../components/library/BookSpineShelf'
import { BooksSection } from '../components/library/BooksSection'
import { NotesSection } from '../components/library/NotesSection'
import { ResourcesSection } from '../components/library/ResourcesSection'

type LibraryTab = 'books' | 'notes' | 'resources'

interface Quote {
  text: string
  author: string
}

const RECENT_AI_ACTIVITIES = [
  {
    action: 'Summarized Chapter 4',
    target: 'Operating Systems',
    time: '2 hours ago',
    icon: Sparkles,
    color: 'text-accent bg-accent/10',
  },
  {
    action: 'Generated Study Flashcards',
    target: 'DBMS Basics',
    time: '5 hours ago',
    icon: ClipboardCheck,
    color: 'text-primary bg-primary/10',
  },
  {
    action: 'Extracted Definitions',
    target: 'Computer Networks',
    time: 'Yesterday',
    icon: FileCode,
    color: 'text-accent bg-accent/10',
  },
]

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { searchQuery } = useSearch()
  const { user } = useAuth()
  const {
    books,
    notes,
    resources,
    activeBookId,
    setActiveBookId,
    loading,
    error,
    isMockMode,
    reloadLibrary,
    updateBookProgress,
    resetDemoLibrary,
  } = useLibrary()

  const [activeTab, setActiveTab] = useState<LibraryTab>('books')
  const [stats, setStats] = useState({
    reading_time: 0,
    daily_goal: 60,
    pages_read: 0,
    streak: 0,
    ai_questions: 0,
  })
  const [hasServerStats, setHasServerStats] = useState(false)

  // Only query backend dashboard stats when a user session is authenticated.
  // When running standalone or as a guest, fall back cleanly without redirecting.
  useEffect(() => {
    if (!user || !localStorage.getItem('token')) {
      setHasServerStats(false)
      return
    }

    let cancelled = false
    const loadServerStats = async () => {
      try {
        const dashboardStats = await getDashboardStats()
        if (!cancelled && dashboardStats) {
          setStats(dashboardStats)
          setHasServerStats(true)
        }
      } catch {
        if (!cancelled) setHasServerStats(false)
      }
    }

    void loadServerStats()
    return () => {
      cancelled = true
    }
  }, [user])

  const quote: Quote = {
    text: 'Books are the quietest and most constant of friends; they are the most accessible and wisest of counselors, and the most patient of teachers.',
    author: 'Charles William Eliot',
  }

  const quickActions = [
    {
      title: 'Summarize Notes',
      desc: 'Distill notebook passages into key summaries',
      icon: Sparkles,
      path: '/notes',
    },
    {
      title: 'Generate Quiz',
      desc: 'Create practice questions from study topics',
      icon: ClipboardCheck,
      path: '/quiz',
    },
    {
      title: 'Study Planner',
      desc: 'Plan reading milestones and timeline tasks',
      icon: Compass,
      path: '/planner',
    },
    {
      title: 'Assignment Helper',
      desc: 'Outline complex reference book problems',
      icon: Cpu,
      path: '/assignment-helper',
    },
  ]

  const query = searchQuery.trim().toLowerCase()

  const filteredBooks = useMemo(() => {
    if (!query) return books
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.code.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.category.toLowerCase().includes(query)
    )
  }, [books, query])

  const filteredNotes = useMemo(() => {
    if (!query) return notes
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(query) ||
        n.subject.toLowerCase().includes(query) ||
        n.content.toLowerCase().includes(query)
    )
  }, [notes, query])

  const filteredResources = useMemo(() => {
    if (!query) return resources
    return resources.filter(
      (r) =>
        r.title.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.subject.toLowerCase().includes(query)
    )
  }, [resources, query])

  const filteredActivities = useMemo(() => {
    if (!query) return RECENT_AI_ACTIVITIES
    return RECENT_AI_ACTIVITIES.filter(
      (a) =>
        a.action.toLowerCase().includes(query) ||
        a.target.toLowerCase().includes(query)
    )
  }, [query])

  const hasGlobalResults =
    !query ||
    filteredBooks.length > 0 ||
    filteredNotes.length > 0 ||
    filteredResources.length > 0 ||
    filteredActivities.length > 0

  // Active reading book (either selected activeBookId, or first "reading" book, or first book)
  const activeBook = useMemo(() => {
    return (
      books.find((b) => b.id === activeBookId) ??
      books.find((b) => b.status === 'reading') ??
      books[0] ??
      null
    )
  }, [books, activeBookId])

  // Library-derived reading progress summary
  const libraryReadingSummary = useMemo(() => {
    const totalPages = books.reduce((sum, b) => sum + b.totalPages, 0)
    const pagesRead = books.reduce((sum, b) => sum + b.pagesRead, 0)
    const completedCount = books.filter((b) => b.status === 'completed').length
    const readingCount = books.filter((b) => b.status === 'reading').length
    const overallPercent =
      totalPages > 0 ? Math.round((pagesRead / totalPages) * 100) : 0
    return {
      totalPages,
      pagesRead,
      completedCount,
      readingCount,
      overallPercent,
    }
  }, [books])

  const handleContinueReading = (bookId: string) => {
    setActiveBookId(bookId)
    navigate('/reading-room')
  }

  const handleQuickProgressBoost = async () => {
    if (!activeBook) return
    const nextPages = Math.min(activeBook.totalPages, activeBook.pagesRead + 10)
    const updated = await updateBookProgress(activeBook.id, nextPages)
    showToast(
      updated.status === 'completed'
        ? `Finished "${updated.title}"!`
        : `Updated "${updated.title}" to ${updated.pagesRead}/${updated.totalPages} pages.`
    )
  }

  const handleResetDemo = async () => {
    await resetDemoLibrary()
    showToast('Restored sample library catalog, notes, and resources.')
  }

  if (loading) {
    return (
      <Card className="p-8">
        <Loading message="Opening your personal library..." />
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-red-500/80" />
          <h2 className="font-serif font-bold text-lg text-text">
            Unable to Load Personal Library
          </h2>
          <p className="text-xs text-text-secondary font-sans max-w-md">{error}</p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void reloadLibrary()}
            className="cursor-pointer"
          >
            Try Again
          </Button>
        </div>
      </Card>
    )
  }

  const activeBookProgress = activeBook ? calculateBookProgress(activeBook) : 0
  const readingGoalPct =
    stats.daily_goal > 0
      ? Math.min(100, Math.round((stats.reading_time / stats.daily_goal) * 100))
      : 0

  return (
    <div className="space-y-6">
      {/* 1. Welcome Banner & Mascot Greeting */}
      <div className="bg-card border border-border rounded-[10px] p-6 shadow-[0_2px_8px_-3px_rgba(139,94,60,0.06)] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-secondary/10 rounded-bl-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center gap-5 max-w-xl">
          <QuillMascot size={72} mood="happy" className="flex-shrink-0" />
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-[10px] font-bold text-accent tracking-wider uppercase bg-accent/15 px-2.5 py-0.5 rounded-[10px]">
                Hi! I&apos;m Quill
              </span>
              {isMockMode && !hasServerStats && (
                <span
                  className="text-[10px] font-sans font-medium text-text-secondary bg-background border border-border px-2.5 py-0.5 rounded-[10px]"
                  title="Library items are stored locally in your browser while backend library endpoints are pending."
                >
                  Local Library Preview
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight font-serif text-text">
              Welcome back, {user?.full_name ?? 'Reader'}!
            </h1>
            <p className="text-xs text-text-secondary font-sans leading-relaxed">
              Your personal library holds {books.length}{' '}
              {books.length === 1 ? 'volume' : 'volumes'}, {notes.length} study{' '}
              {notes.length === 1 ? 'note' : 'notes'}, and {resources.length} learning{' '}
              {resources.length === 1 ? 'resource' : 'resources'}.
            </p>
          </div>
        </div>

        <div className="hidden md:block w-px self-stretch bg-border/60" />

        {/* Quote of the Day */}
        <div className="flex-1 max-w-sm">
          <p className="text-xs font-serif italic text-text/75 leading-relaxed relative pl-3">
            <span className="text-lg font-serif text-primary absolute -left-1 -top-1">
              &ldquo;
            </span>
            {quote.text}
            <span className="text-lg font-serif text-primary">&rdquo;</span>
          </p>
          <p className="text-[10px] font-sans font-semibold text-text-secondary uppercase tracking-wider mt-2.5 text-right">
            &mdash; {quote.author}
          </p>
        </div>
      </div>

      {!hasGlobalResults ? (
        <EmptyState
          title="No matching catalog items found."
          description={`I couldn't find any books, notes, resources, or activities matching "${searchQuery}".`}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left / Center Column (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Reading & Library Progress Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Active Reading */}
              <Card className="flex flex-col justify-between bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-bold text-accent uppercase tracking-wider font-sans">
                      Active Reading
                    </p>
                    {activeBook && <ReadingStatusBadge status={activeBook.status} />}
                  </div>
                  <CardTitle className="text-base font-serif font-bold">
                    {activeBook ? activeBook.title : 'No Volume Selected'}
                  </CardTitle>
                  <CardDescription>
                    {activeBook
                      ? `${activeBook.code} · ${activeBook.author}`
                      : 'Add a book to your catalog to start tracking reading progress.'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {activeBook ? (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-text-secondary font-sans">
                          <span>
                            Progress: {activeBook.pagesRead} / {activeBook.totalPages}{' '}
                            pages
                          </span>
                          <span className="font-semibold text-text">
                            {activeBookProgress}%
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-1.5 border border-border/60 overflow-hidden">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${activeBookProgress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleContinueReading(activeBook.id)}
                          variant="secondary"
                          size="sm"
                          className="flex-1 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Continue Reading
                        </Button>
                        <Button
                          onClick={() => void handleQuickProgressBoost()}
                          variant="outline"
                          size="sm"
                          disabled={activeBook.pagesRead >= activeBook.totalPages}
                          className="text-xs px-2.5 flex items-center gap-1 cursor-pointer"
                          title="Log +10 pages read"
                        >
                          <Plus className="w-3.5 h-3.5" /> 10 pp.
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      onClick={() => setActiveTab('books')}
                      variant="primary"
                      size="sm"
                      className="w-full text-xs cursor-pointer"
                    >
                      Add First Book
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Reading Progress Overview */}
              <Card className="flex flex-col justify-between bg-card">
                <CardHeader className="pb-2">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider font-sans">
                    {hasServerStats ? 'Session Statistics' : 'Library Reading Progress'}
                  </p>
                  <CardTitle className="text-base font-serif font-bold">
                    {hasServerStats
                      ? "Today's Reading Target"
                      : 'Collection Completion'}
                  </CardTitle>
                  <CardDescription>
                    {hasServerStats
                      ? 'Daily focus time goal for study efficiency'
                      : 'Combined page progress across your personal catalog'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      {hasServerStats ? (
                        <>
                          <p className="text-2xl font-bold text-text font-serif">
                            {stats.reading_time}{' '}
                            <span className="text-xs text-text-secondary font-sans font-medium">
                              min
                            </span>
                          </p>
                          <p className="text-[10px] text-text-secondary">
                            Goal: {stats.daily_goal} min ({readingGoalPct}% met)
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-2xl font-bold text-text font-serif">
                            {libraryReadingSummary.overallPercent}%{' '}
                            <span className="text-xs text-text-secondary font-sans font-medium">
                              read
                            </span>
                          </p>
                          <p className="text-[10px] text-text-secondary">
                            {libraryReadingSummary.pagesRead} of{' '}
                            {libraryReadingSummary.totalPages} catalog pages
                          </p>
                        </>
                      )}
                    </div>

                    {/* Visual Circle Meter */}
                    <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r="24"
                          className="stroke-border"
                          strokeWidth="3"
                          fill="transparent"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="24"
                          className="stroke-accent transition-all duration-300"
                          strokeWidth="3.5"
                          fill="transparent"
                          strokeDasharray={2 * Math.PI * 24}
                          strokeDashoffset={
                            2 *
                            Math.PI *
                            24 *
                            (1 -
                              (hasServerStats
                                ? Math.min(stats.reading_time / Math.max(1, stats.daily_goal), 1)
                                : libraryReadingSummary.overallPercent / 100))
                          }
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute text-center flex flex-col items-center justify-center">
                        <Flame className="w-4 h-4 text-accent" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-[10px] text-text-secondary border-t border-border/40 pt-3">
                    <div className="border-r border-border/40">
                      <p className="font-bold text-text">
                        {hasServerStats
                          ? `${stats.pages_read} Pages`
                          : `${libraryReadingSummary.readingCount} Active`}
                      </p>
                      <p>{hasServerStats ? 'Read today' : 'Books in progress'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-text">
                        {hasServerStats
                          ? stats.streak
                          : `${libraryReadingSummary.completedCount} Finished`}
                      </p>
                      <p>{hasServerStats ? 'Current streak' : 'Completed volumes'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 2. Animated Study Bookshelf */}
            {filteredBooks.length > 0 && (
              <BookSpineShelf
                books={filteredBooks}
                heading="Study Bookshelf"
                subtitle={`${filteredBooks.length} ${
                  filteredBooks.length === 1 ? 'volume' : 'volumes'
                } on shelf`}
                onUpdateProgress={(id, pages) => void updateBookProgress(id, pages)}
                onOpenInReadingRoom={handleContinueReading}
              />
            )}

            {/* 3. Personal Library Dashboard Workspace (Books, Notes, Learning Resources) */}
            <div className="space-y-4 pt-2 border-t border-border/70">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  className="inline-flex flex-wrap items-center gap-1.5 bg-card border border-border rounded-[10px] p-1"
                  role="tablist"
                  aria-label="Personal Library Sections"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'books'}
                    onClick={() => setActiveTab('books')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
                      activeTab === 'books'
                        ? 'bg-primary text-white font-semibold'
                        : 'text-text-secondary hover:text-text font-medium'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Books ({filteredBooks.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'notes'}
                    onClick={() => setActiveTab('notes')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
                      activeTab === 'notes'
                        ? 'bg-primary text-white font-semibold'
                        : 'text-text-secondary hover:text-text font-medium'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Notes ({filteredNotes.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'resources'}
                    onClick={() => setActiveTab('resources')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-xs font-sans transition-colors cursor-pointer ${
                      activeTab === 'resources'
                        ? 'bg-primary text-white font-semibold'
                        : 'text-text-secondary hover:text-text font-medium'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Resources ({filteredResources.length})</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/bookshelf')}
                    className="text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Full Bookshelf <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                  {isMockMode && (
                    <button
                      type="button"
                      onClick={() => void handleResetDemo()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] border border-border bg-card text-[11px] font-sans text-text-secondary hover:text-primary transition-colors cursor-pointer"
                      title="Restore default sample library items"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Sample
                    </button>
                  )}
                </div>
              </div>

              {activeTab === 'books' && <BooksSection compact />}
              {activeTab === 'notes' && <NotesSection />}
              {activeTab === 'resources' && <ResourcesSection />}
            </div>
          </div>

          {/* Right Column (1/3 width) */}
          <div className="space-y-6">
            {/* 1. Mascot Study Tip Widget */}
            <Card className="p-5 bg-card border-accent/25 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-accent/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-start gap-4">
                <QuillMascot
                  size={48}
                  mood="reading"
                  className="flex-shrink-0 mt-0.5"
                />
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-xs text-accent uppercase tracking-wider">
                    Quill&apos;s Wisdom Tip
                  </h4>
                  <p className="text-xs font-serif italic text-text/75 leading-relaxed">
                    &ldquo;Every page you read brings you closer to your goals. Take
                    short 5-minute Pomodoro breaks to organize concepts in your
                    memory.&rdquo;
                  </p>
                  <p className="text-[9px] text-text-secondary font-sans font-bold">
                    &mdash; Library Ledger CS-1
                  </p>
                </div>
              </div>
            </Card>

            {/* 2. Quick Actions */}
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-lg text-text">Quick Actions</h3>
              <div className="grid grid-cols-1 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      type="button"
                      key={action.title}
                      onClick={() => navigate(action.path)}
                      className="w-full text-left p-4 bg-card border border-border rounded-[10px] shadow-[0_1.5px_4px_-1px_rgba(139,94,60,0.04)] hover:border-primary/50 hover:bg-secondary/5 transition-all duration-200 group flex items-start gap-3.5 cursor-pointer"
                    >
                      <div className="p-2 rounded-[10px] bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-text group-hover:text-primary transition-colors">
                          {action.title}
                        </p>
                        <p className="text-[10px] text-text-secondary leading-normal font-sans">
                          {action.desc}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 3. Calendar Block */}
            <Card className="p-5 bg-card">
              <div className="flex items-center justify-between mb-4 border-b border-border/55 pb-3">
                <h4 className="font-serif font-bold text-sm text-text flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-primary" /> Study Schedule
                </h4>
                <button
                  type="button"
                  onClick={() => navigate('/planner')}
                  className="text-[10px] font-sans font-semibold text-accent bg-accent/15 px-2 py-0.5 rounded-[10px] hover:bg-accent/25 transition-colors cursor-pointer"
                >
                  Open Planner
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center mb-4">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                  <span key={idx} className="text-[9px] font-bold text-text/45">
                    {d}
                  </span>
                ))}
                {[12, 13, 14, 15, 16, 17, 18].map((day, idx) => {
                  const isToday = day === 15
                  return (
                    <div
                      key={idx}
                      className={`p-1.5 rounded-[6px] text-xs font-sans font-semibold flex flex-col items-center justify-center ${
                        isToday
                          ? 'bg-accent text-white shadow-sm'
                          : 'hover:bg-secondary/15 text-text/75'
                      }`}
                    >
                      <span>{day}</span>
                      {idx % 3 === 0 && !isToday && (
                        <span className="w-1 h-1 bg-primary rounded-full mt-0.5" />
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="space-y-3 pt-2">
                <div className="border-l-2 border-primary pl-3 py-0.5 space-y-0.5">
                  <p className="text-[10px] font-bold text-text">DBMS Quiz Prep</p>
                  <p className="text-[9px] text-text-secondary">
                    14:00 - 15:30 &bull; 3 topics remaining
                  </p>
                </div>
                <div className="border-l-2 border-accent pl-3 py-0.5 space-y-0.5">
                  <p className="text-[10px] font-bold text-text">
                    Network Protocols Reading
                  </p>
                  <p className="text-[9px] text-text-secondary">
                    16:30 - 18:00 &bull; Chapter 3 TCP/UDP
                  </p>
                </div>
              </div>
            </Card>

            {/* 4. Recent AI Log */}
            {filteredActivities.length > 0 && (
              <Card className="p-5 bg-card">
                <h4 className="font-serif font-bold text-sm text-text flex items-center gap-2 border-b border-border/55 pb-3 mb-4">
                  <History className="w-4 h-4 text-primary" /> Recent AI Log
                </h4>
                <div className="space-y-4">
                  {filteredActivities.map((act, idx) => {
                    const Icon = act.icon
                    return (
                      <div key={idx} className="flex gap-3 items-start">
                        <div className={`p-2 rounded-lg ${act.color} self-start`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-text leading-tight">
                            {act.action}
                          </p>
                          <p className="text-[9px] text-text-secondary">
                            {act.target} &bull; {act.time}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
