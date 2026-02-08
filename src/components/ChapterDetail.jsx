import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Star, Trash2, Edit2, X, FileText, Filter } from 'lucide-react'
import { getBookById, addReflection, updateReflection, deleteReflection, toggleReflectionStar } from '../utils/storage'
import { generateId, formatDate, getRelativeTime } from '../utils/helpers'

/**
 * ChapterDetail component - shows all reflections for a specific chapter
 * Includes reflection CRUD, starring, and filtering
 */
function ChapterDetail() {
  const { bookId, chapterId } = useParams()
  const navigate = useNavigate()
  
  // State for book and chapter data
  const [book, setBook] = useState(null)
  const [chapter, setChapter] = useState(null)
  
  // State for reflection modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingReflection, setEditingReflection] = useState(null)
  
  // State for reflection form
  const [reflectionContent, setReflectionContent] = useState('')
  const [reflectionPage, setReflectionPage] = useState('')
  const [reflectionStarred, setReflectionStarred] = useState(false)
  
  // State for delete confirmation
  const [deletingReflection, setDeletingReflection] = useState(null)
  
  // State for filter (show starred first)
  const [showStarredFirst, setShowStarredFirst] = useState(false)

  // Load book and chapter data on mount
  useEffect(() => {
    const bookData = getBookById(bookId)
    if (bookData) {
      setBook(bookData)
      const chapterData = bookData.chapters?.find(c => c.id === chapterId)
      if (chapterData) {
        setChapter(chapterData)
      } else {
        // Chapter not found, redirect to book
        navigate(`/book/${bookId}`)
      }
    } else {
      // Book not found, redirect to home
      navigate('/')
    }
  }, [bookId, chapterId, navigate])

  /**
   * Refresh chapter data from storage
   */
  const refreshData = () => {
    const bookData = getBookById(bookId)
    setBook(bookData)
    const chapterData = bookData?.chapters?.find(c => c.id === chapterId)
    setChapter(chapterData)
  }

  // Return loading state while fetching
  if (!book || !chapter) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500">Laddar...</p>
      </div>
    )
  }

  // Get sorted reflections
  const sortedReflections = [...(chapter.reflections || [])].sort((a, b) => {
    if (showStarredFirst) {
      // Starred items first, then by date
      if (a.isStarred && !b.isStarred) return -1
      if (!a.isStarred && b.isStarred) return 1
    }
    // Sort by date (newest first)
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const starredCount = chapter.reflections?.filter(r => r.isStarred).length || 0

  /**
   * Handle adding a new reflection
   */
  const handleAddReflection = () => {
    if (!reflectionContent.trim()) return

    const newReflection = {
      id: generateId(),
      content: reflectionContent.trim(),
      pageNumber: reflectionPage.trim() || null,
      isStarred: reflectionStarred,
      createdAt: new Date().toISOString()
    }

    addReflection(bookId, chapterId, newReflection)
    refreshData()
    resetForm()
    setShowAddModal(false)
  }

  /**
   * Handle updating a reflection
   */
  const handleUpdateReflection = () => {
    if (!reflectionContent.trim() || !editingReflection) return

    updateReflection(bookId, chapterId, editingReflection.id, {
      content: reflectionContent.trim(),
      pageNumber: reflectionPage.trim() || null,
      isStarred: reflectionStarred
    })
    
    refreshData()
    resetForm()
    setEditingReflection(null)
  }

  /**
   * Handle deleting a reflection
   */
  const handleDeleteReflection = () => {
    if (!deletingReflection) return

    deleteReflection(bookId, chapterId, deletingReflection.id)
    refreshData()
    setDeletingReflection(null)
  }

  /**
   * Handle toggling star on a reflection
   */
  const handleToggleStar = (reflectionId) => {
    toggleReflectionStar(bookId, chapterId, reflectionId)
    refreshData()
  }

  /**
   * Open edit modal with reflection data
   */
  const openEditModal = (reflection) => {
    setReflectionContent(reflection.content)
    setReflectionPage(reflection.pageNumber || '')
    setReflectionStarred(reflection.isStarred)
    setEditingReflection(reflection)
  }

  /**
   * Reset form fields
   */
  const resetForm = () => {
    setReflectionContent('')
    setReflectionPage('')
    setReflectionStarred(false)
  }

  /**
   * Close any open modal
   */
  const closeModal = () => {
    setShowAddModal(false)
    setEditingReflection(null)
    resetForm()
  }

  return (
    <div className="px-4 py-6 pb-24">
      {/* Header with back button and title */}
      <header className="mb-6">
        {/* Back button */}
        <button
          onClick={() => navigate(`/book/${bookId}`)}
          className="touch-target flex items-center gap-2 text-slate-600 mb-4 -ml-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Tillbaka till {book.title}</span>
        </button>

        {/* Chapter title */}
        <h1 className="text-2xl font-bold text-slate-900 mb-1">
          {chapter.title}
        </h1>
        
        {/* Reflection count */}
        <p className="text-sm text-slate-500">
          {chapter.reflections?.length || 0} reflektioner
          {starredCount > 0 && ` · ${starredCount} stjärnmärkta`}
        </p>
      </header>

      {/* Filter toggle */}
      {chapter.reflections?.length > 1 && (
        <div className="mb-4">
          <button
            onClick={() => setShowStarredFirst(!showStarredFirst)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              showStarredFirst
                ? 'bg-accent-100 text-accent-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Star className={`w-4 h-4 ${showStarredFirst ? 'fill-accent-500' : ''}`} />
            Stjärnmärkta först
          </button>
        </div>
      )}

      {/* Reflections list */}
      {(!chapter.reflections || chapter.reflections.length === 0) ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            Inga reflektioner ännu. Lägg till din första tanke!
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {sortedReflections.map((reflection) => (
            <li 
              key={reflection.id} 
              className={`card transition-colors ${
                reflection.isStarred 
                  ? 'bg-amber-50 border-2 border-amber-200' 
                  : ''
              }`}
            >
              {/* Reflection header with star and actions */}
              <div className="flex items-start justify-between gap-2 mb-2">
                {/* Star button */}
                <button
                  onClick={() => handleToggleStar(reflection.id)}
                  className={`touch-target p-1 -ml-1 rounded-full transition-colors ${
                    reflection.isStarred 
                      ? 'text-accent-500' 
                      : 'text-slate-300 hover:text-slate-400'
                  }`}
                  aria-label={reflection.isStarred ? 'Ta bort stjärna' : 'Stjärnmärk'}
                >
                  <Star 
                    className={`w-5 h-5 ${reflection.isStarred ? 'fill-current' : ''}`} 
                  />
                </button>

                {/* Action buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(reflection)}
                    className="touch-target p-2 rounded-full hover:bg-slate-100 transition-colors"
                    aria-label="Redigera reflektion"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    onClick={() => setDeletingReflection(reflection)}
                    className="touch-target p-2 rounded-full hover:bg-red-50 transition-colors"
                    aria-label="Ta bort reflektion"
                  >
                    <Trash2 className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Reflection content */}
              <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                {reflection.content}
              </p>

              {/* Reflection meta (page number and date) */}
              <div className="flex items-center gap-3 mt-3 text-sm text-slate-500">
                {reflection.pageNumber && (
                  <span className="bg-slate-100 px-2 py-0.5 rounded">
                    Sida {reflection.pageNumber}
                  </span>
                )}
                <span title={formatDate(reflection.createdAt)}>
                  {getRelativeTime(reflection.createdAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Floating add button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-slate-800 text-white rounded-full shadow-lg flex items-center justify-center active:bg-slate-900 transition-colors"
        aria-label="Lägg till reflektion"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Add/Edit reflection modal */}
      {(showAddModal || editingReflection) && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {editingReflection ? 'Redigera reflektion' : 'Ny reflektion'}
              </h2>
              <button
                onClick={closeModal}
                className="touch-target p-2 -mr-2 rounded-full hover:bg-slate-100"
                aria-label="Stäng"
              >
                <X className="w-6 h-6" />
              </button>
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
                className="textarea-field min-h-[150px]"
                autoFocus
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

            {/* Submit button */}
            <button
              onClick={editingReflection ? handleUpdateReflection : handleAddReflection}
              disabled={!reflectionContent.trim()}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingReflection ? 'Spara ändringar' : 'Spara reflektion'}
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingReflection && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-2">Ta bort reflektion?</h2>
            <p className="text-slate-600 mb-6">
              Är du säker på att du vill ta bort denna reflektion? 
              Åtgärden kan inte ångras.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingReflection(null)}
                className="flex-1 btn-secondary"
              >
                Avbryt
              </button>
              <button
                onClick={handleDeleteReflection}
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

export default ChapterDetail
