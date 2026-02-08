import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Plus, ChevronRight, Trash2, Edit2, X, BookOpen, Star } from 'lucide-react'
import { getBookById, updateBook, addChapter, updateChapter, deleteChapter, addReflection } from '../utils/storage'
import { generateId, getStatusDisplay, formatDateShort } from '../utils/helpers'

/**
 * BookDetail component - shows all chapters for a specific book
 * Includes chapter CRUD and book status management
 */
function BookDetail() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  
  // State for book data
  const [book, setBook] = useState(null)
  
  // State for chapter modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingChapter, setEditingChapter] = useState(null)
  const [chapterTitle, setChapterTitle] = useState('')
  
  // State for reflection fields (when adding a new chapter)
  const [reflectionContent, setReflectionContent] = useState('')
  const [reflectionPage, setReflectionPage] = useState('')
  const [reflectionStarred, setReflectionStarred] = useState(false)
  
  // State for delete confirmation
  const [deletingChapter, setDeletingChapter] = useState(null)
  
  // State for status dropdown
  const [showStatusMenu, setShowStatusMenu] = useState(false)

  // Load book data on mount
  useEffect(() => {
    const bookData = getBookById(bookId)
    if (bookData) {
      setBook(bookData)
    } else {
      // Book not found, redirect to home
      navigate('/')
    }
  }, [bookId, navigate])

  // Return loading state while fetching
  if (!book) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500">Laddar...</p>
      </div>
    )
  }

  const statusDisplay = getStatusDisplay(book.status)

  /**
   * Handle status change
   */
  const handleStatusChange = (newStatus) => {
    updateBook(bookId, { status: newStatus })
    setBook({ ...book, status: newStatus })
    setShowStatusMenu(false)
  }

  /**
   * Handle adding a new chapter
   * Also adds a reflection if content is provided
   */
  const handleAddChapter = () => {
    if (!chapterTitle.trim()) return

    // Create the chapter first
    const newChapter = {
      id: generateId(),
      title: chapterTitle.trim(),
      reflections: []
    }

    addChapter(bookId, newChapter)
    
    // If reflection content exists, add the reflection to the new chapter
    if (reflectionContent.trim()) {
      const newReflection = {
        id: generateId(),
        content: reflectionContent.trim(),
        pageNumber: reflectionPage.trim() || null,
        isStarred: reflectionStarred,
        createdAt: new Date().toISOString()
      }
      
      addReflection(bookId, newChapter.id, newReflection)
    }
    
    // Refresh book data and reset form
    setBook(getBookById(bookId))
    setChapterTitle('')
    setReflectionContent('')
    setReflectionPage('')
    setReflectionStarred(false)
    setShowAddModal(false)
  }

  /**
   * Handle updating a chapter
   */
  const handleUpdateChapter = () => {
    if (!chapterTitle.trim() || !editingChapter) return

    updateChapter(bookId, editingChapter.id, {
      title: chapterTitle.trim()
    })
    
    setBook(getBookById(bookId))
    setChapterTitle('')
    setEditingChapter(null)
  }

  /**
   * Handle deleting a chapter
   */
  const handleDeleteChapter = () => {
    if (!deletingChapter) return

    deleteChapter(bookId, deletingChapter.id)
    setBook(getBookById(bookId))
    setDeletingChapter(null)
  }

  /**
   * Open edit modal with chapter data
   */
  const openEditModal = (chapter, e) => {
    e.preventDefault()
    e.stopPropagation()
    setChapterTitle(chapter.title)
    setEditingChapter(chapter)
  }

  /**
   * Close any open modal
   */
  const closeModal = () => {
    setShowAddModal(false)
    setEditingChapter(null)
    setChapterTitle('')
    setReflectionContent('')
    setReflectionPage('')
    setReflectionStarred(false)
  }

  return (
    <div className="px-4 py-6 pb-24">
      {/* Header with back button and title */}
      <header className="mb-6">
        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="touch-target flex items-center gap-2 text-slate-600 mb-4 -ml-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Tillbaka</span>
        </button>

        {/* Book title */}
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          {book.title}
        </h1>

        {/* Status badge with dropdown */}
        <div className="relative inline-block">
          <button
            onClick={() => setShowStatusMenu(!showStatusMenu)}
            className={`px-3 py-1 rounded-full text-sm font-medium ${statusDisplay.colorClass} transition-colors`}
          >
            {statusDisplay.text}
          </button>
          
          {/* Status dropdown menu */}
          {showStatusMenu && (
            <>
              {/* Backdrop to close menu */}
              <div 
                className="fixed inset-0 z-10"
                onClick={() => setShowStatusMenu(false)}
              />
              
              <div className="absolute left-0 top-full mt-2 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20 min-w-[140px]">
                {['läser', 'pausad', 'avslutad'].map((status) => {
                  const display = getStatusDisplay(status)
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2 ${
                        book.status === status ? 'font-semibold' : ''
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full ${display.dotClass}`} />
                      {display.text}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Book info */}
        <p className="text-sm text-slate-500 mt-2">
          Tillagd {formatDateShort(book.createdAt)}
        </p>
      </header>

      {/* Chapters section */}
      <section>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          Kapitel ({book.chapters?.length || 0})
        </h2>

        {/* Centered add chapter button - always visible */}
        <div className="mb-6">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full py-4 bg-slate-800 text-white rounded-xl font-semibold text-lg shadow-md active:bg-slate-900 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-6 h-6" />
            Lägg till kapitel
          </button>
        </div>

        {/* Chapter list */}
        {(!book.chapters || book.chapters.length === 0) ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">
              Inga kapitel ännu. Tryck på knappen ovan för att lägga till ditt första kapitel!
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {book.chapters.map((chapter, index) => {
              const reflectionCount = chapter.reflections?.length || 0
              const hasStarredReflection = chapter.reflections?.some(r => r.isStarred) || false
              
              return (
                <li key={chapter.id}>
                  <Link
                    to={`/book/${bookId}/chapter/${chapter.id}`}
                    className="card flex items-center gap-4 active:bg-slate-50 transition-colors"
                  >
                    {/* Chapter number */}
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-medium text-slate-600">
                        {index + 1}
                      </span>
                    </div>
                    
                    {/* Chapter info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-slate-900 truncate flex items-center gap-2">
                        {chapter.title}
                        {hasStarredReflection && (
                          <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
                        )}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {reflectionCount} {reflectionCount === 1 ? 'reflektion' : 'reflektioner'}
                      </p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => openEditModal(chapter, e)}
                        className="touch-target p-2 rounded-full hover:bg-slate-100 transition-colors"
                        aria-label="Redigera kapitel"
                      >
                        <Edit2 className="w-5 h-5 text-slate-400" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          setDeletingChapter(chapter)
                        }}
                        className="touch-target p-2 rounded-full hover:bg-red-50 transition-colors"
                        aria-label="Ta bort kapitel"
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
      </section>

      {/* Floating add button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-slate-800 text-white rounded-full shadow-lg flex items-center justify-center active:bg-slate-900 transition-colors"
        aria-label="Lägg till kapitel"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Add/Edit chapter modal */}
      {(showAddModal || editingChapter) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingChapter ? 'Redigera kapitel' : 'Lägg till kapitel'}
              </h2>
              <button
                onClick={closeModal}
                className="touch-target p-2 -mr-2 rounded-full hover:bg-slate-100"
                aria-label="Stäng"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Chapter title input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Kapitelnamn
              </label>
              <input
                type="text"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                placeholder="T.ex. Kapitel 1 eller Introduktion"
                className="input-field"
                autoFocus
              />
            </div>

            {/* Reflection fields - only show when adding new chapter */}
            {!editingChapter && (
              <>
                {/* Divider */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-3 bg-white text-slate-500">
                      Lägg till första reflektionen (valfritt)
                    </span>
                  </div>
                </div>

                {/* Reflection content textarea */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Din reflektion
                  </label>
                  <textarea
                    value={reflectionContent}
                    onChange={(e) => setReflectionContent(e.target.value)}
                    placeholder="Skriv dina tankar, citat eller insikter..."
                    className="textarea-field min-h-[120px]"
                  />
                </div>

                {/* Page number input */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Sidonummer/position (valfritt)
                  </label>
                  <input
                    type="text"
                    value={reflectionPage}
                    onChange={(e) => setReflectionPage(e.target.value)}
                    placeholder="T.ex. 42 eller 10%"
                    className="input-field"
                  />
                </div>

                {/* Star toggle */}
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={() => setReflectionStarred(!reflectionStarred)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-colors w-full ${
                      reflectionStarred
                        ? 'border-accent-300 bg-accent-50 text-accent-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Star 
                      className={`w-5 h-5 ${reflectionStarred ? 'fill-accent-500 text-accent-500' : ''}`} 
                    />
                    <span className="font-medium">
                      {reflectionStarred ? 'Stjärnmärkt' : 'Stjärnmärk denna reflektion'}
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* Submit button */}
            <button
              onClick={editingChapter ? handleUpdateChapter : handleAddChapter}
              disabled={!chapterTitle.trim()}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingChapter ? 'Spara ändringar' : 'Spara'}
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingChapter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-2">Ta bort kapitel?</h2>
            <p className="text-slate-600 mb-6">
              Är du säker på att du vill ta bort "{deletingChapter.title}"? 
              Alla reflektioner i kapitlet kommer också att tas bort.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingChapter(null)}
                className="flex-1 btn-secondary"
              >
                Avbryt
              </button>
              <button
                onClick={handleDeleteChapter}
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

export default BookDetail
