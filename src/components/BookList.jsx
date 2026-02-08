import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Book, ChevronRight, Trash2, Edit2, X } from 'lucide-react'
import { getBooks, addBook, updateBook, deleteBook } from '../utils/storage'
import { generateId, getStatusDisplay, countReflections, formatDateShort } from '../utils/helpers'

/**
 * BookList component - main page displaying all books
 * Includes filtering by status and add/edit/delete functionality
 */
function BookList() {
  // State for books data
  const [books, setBooks] = useState([])
  
  // State for status filter
  const [filter, setFilter] = useState('alla')
  
  // State for modal/form visibility
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingBook, setEditingBook] = useState(null)
  
  // State for new/edit book form
  const [bookTitle, setBookTitle] = useState('')
  const [bookStatus, setBookStatus] = useState('läser')
  
  // State for delete confirmation
  const [deletingBook, setDeletingBook] = useState(null)

  // Load books from storage on mount
  useEffect(() => {
    setBooks(getBooks())
  }, [])

  // Filter books based on selected status
  const filteredBooks = books.filter(book => {
    if (filter === 'alla') return true
    return book.status === filter
  })

  /**
   * Handle adding a new book
   */
  const handleAddBook = () => {
    if (!bookTitle.trim()) return

    const newBook = {
      id: generateId(),
      title: bookTitle.trim(),
      status: bookStatus,
      createdAt: new Date().toISOString(),
      chapters: []
    }

    addBook(newBook)
    setBooks(getBooks())
    setBookTitle('')
    setBookStatus('läser')
    setShowAddModal(false)
  }

  /**
   * Handle updating an existing book
   */
  const handleUpdateBook = () => {
    if (!bookTitle.trim() || !editingBook) return

    updateBook(editingBook.id, {
      title: bookTitle.trim(),
      status: bookStatus
    })
    
    setBooks(getBooks())
    setBookTitle('')
    setBookStatus('läser')
    setEditingBook(null)
  }

  /**
   * Handle deleting a book
   */
  const handleDeleteBook = () => {
    if (!deletingBook) return

    deleteBook(deletingBook.id)
    setBooks(getBooks())
    setDeletingBook(null)
  }

  /**
   * Open edit modal with book data
   */
  const openEditModal = (book, e) => {
    e.preventDefault()
    e.stopPropagation()
    setBookTitle(book.title)
    setBookStatus(book.status)
    setEditingBook(book)
  }

  /**
   * Close any open modal
   */
  const closeModal = () => {
    setShowAddModal(false)
    setEditingBook(null)
    setBookTitle('')
    setBookStatus('läser')
  }

  return (
    <div className="px-4 py-6 pb-24">
      {/* Header with title and search */}
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Mina böcker</h1>
        <Link 
          to="/search"
          className="touch-target p-2 rounded-full hover:bg-slate-200 transition-colors"
          aria-label="Sök"
        >
          <Search className="w-6 h-6 text-slate-600" />
        </Link>
      </header>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4">
        {['alla', 'läser', 'avslutad', 'pausad'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === status
                ? 'bg-slate-800 text-white'
                : 'bg-slate-200 text-slate-700 active:bg-slate-300'
            }`}
          >
            {status === 'alla' ? 'Alla' : getStatusDisplay(status).text}
          </button>
        ))}
      </div>

      {/* Centered add book button - always visible */}
      <div className="mb-6">
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full py-4 bg-slate-800 text-white rounded-xl font-semibold text-lg shadow-md active:bg-slate-900 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-6 h-6" />
          Lägg till bok
        </button>
      </div>

      {/* Book list */}
      {filteredBooks.length === 0 ? (
        <div className="text-center py-12">
          <Book className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            {filter === 'alla' 
              ? 'Inga böcker ännu. Tryck på knappen ovan för att lägga till din första bok!'
              : `Inga böcker med status "${getStatusDisplay(filter).text}"`}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredBooks.map((book) => {
            const statusDisplay = getStatusDisplay(book.status)
            const reflectionCount = countReflections(book)
            
            return (
              <li key={book.id}>
                <Link
                  to={`/book/${book.id}`}
                  className="card flex items-center gap-4 active:bg-slate-50 transition-colors"
                >
                  {/* Status indicator dot */}
                  <div className={`w-3 h-3 rounded-full ${statusDisplay.dotClass} flex-shrink-0`} />
                  
                  {/* Book info */}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-slate-900 truncate">
                      {book.title}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {book.chapters?.length || 0} kapitel · {reflectionCount} reflektioner
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => openEditModal(book, e)}
                      className="touch-target p-2 rounded-full hover:bg-slate-100 transition-colors"
                      aria-label="Redigera bok"
                    >
                      <Edit2 className="w-5 h-5 text-slate-400" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setDeletingBook(book)
                      }}
                      className="touch-target p-2 rounded-full hover:bg-red-50 transition-colors"
                      aria-label="Ta bort bok"
                    >
                      <Trash2 className="w-5 h-5 text-slate-400" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {/* Floating add button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-slate-800 text-white rounded-full shadow-lg flex items-center justify-center active:bg-slate-900 transition-colors"
        aria-label="Lägg till bok"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Add/Edit book modal */}
      {(showAddModal || editingBook) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6">
            {/* Modal header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingBook ? 'Redigera bok' : 'Lägg till bok'}
              </h2>
              <button
                onClick={closeModal}
                className="touch-target p-2 -mr-2 rounded-full hover:bg-slate-100"
                aria-label="Stäng"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Book title input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Boktitel
              </label>
              <input
                type="text"
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Ange bokens titel"
                className="input-field"
                autoFocus
              />
            </div>

            {/* Status select */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>
              <div className="flex gap-2">
                {['läser', 'pausad', 'avslutad'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setBookStatus(status)}
                    className={`flex-1 py-3 rounded-lg text-sm font-medium transition-colors ${
                      bookStatus === status
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-700 active:bg-slate-200'
                    }`}
                  >
                    {getStatusDisplay(status).text}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit button */}
            <button
              onClick={editingBook ? handleUpdateBook : handleAddBook}
              disabled={!bookTitle.trim()}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingBook ? 'Spara ändringar' : 'Lägg till bok'}
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingBook && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-2">Ta bort bok?</h2>
            <p className="text-slate-600 mb-6">
              Är du säker på att du vill ta bort "{deletingBook.title}"? 
              Alla kapitel och reflektioner kommer också att tas bort.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingBook(null)}
                className="flex-1 btn-secondary"
              >
                Avbryt
              </button>
              <button
                onClick={handleDeleteBook}
                className="flex-1 btn-danger"
              >
                Ta bort
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookList
