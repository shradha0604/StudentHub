import React from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Loading } from '../components/ui/Loading'
import { EmptyState } from '../components/ui/EmptyState'
import { useLibrary } from '../context/LibraryContext'
import { useSearch } from '../context/SearchContext'
import { BookSpineShelf } from '../components/library/BookSpineShelf'
import { BooksSection } from '../components/library/BooksSection'

const Bookshelf: React.FC = () => {
  const navigate = useNavigate()
  const { searchQuery } = useSearch()
  const {
    books,
    loading,
    error,
    reloadLibrary,
    updateBookProgress,
    setActiveBookId,
  } = useLibrary()

  const query = searchQuery.trim().toLowerCase()
  const filteredBooks = query
    ? books.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.code.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.category.toLowerCase().includes(query)
      )
    : books

  const handleOpenInReadingRoom = (bookId: string) => {
    setActiveBookId(bookId)
    navigate('/reading-room')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-serif text-text mb-1">
          My Bookshelf
        </h1>
        <p className="text-sm text-text-secondary font-sans">
          Catalog, track reading progress, and inspect spines across your personal collection.
        </p>
      </div>

      {loading ? (
        <Card className="p-8">
          <Loading message="Arranging volumes on your bookshelf..." />
        </Card>
      ) : error ? (
        <Card className="p-8">
          <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-red-500/80" />
            <h2 className="font-serif font-bold text-lg text-text">
              Unable to Load Bookshelf
            </h2>
            <p className="text-xs text-text-secondary font-sans max-w-md">{error}</p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void reloadLibrary()}
              className="cursor-pointer"
            >
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-10">
          {/* Wooden Shelf Display */}
          {filteredBooks.length > 0 ? (
            <BookSpineShelf
              books={filteredBooks}
              shelfLabel="Personal Library Catalog"
              onUpdateProgress={(id, pages) => void updateBookProgress(id, pages)}
              onOpenInReadingRoom={handleOpenInReadingRoom}
            />
          ) : searchQuery.trim() ? (
            <EmptyState
              title="No matching books found."
              description={`I couldn't find any textbooks or journals matching "${searchQuery}".`}
            />
          ) : null}

          {/* Full Catalog Management Section (Add, Edit, Delete, Filter, Progress) */}
          <BooksSection />
        </div>
      )}
    </div>
  )
}

export default Bookshelf
