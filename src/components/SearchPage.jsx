import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Search, Book, BookOpen, FileText, Star } from 'lucide-react'
import { getBooks } from '../utils/storage'
import { searchBooks, truncateText } from '../utils/helpers'

/**
 * SearchPage component - global search across books, chapters, and reflections
 */
function SearchPage() {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  
  // State for search
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [books, setBooks] = useState([])

  // Load books on mount
  useEffect(() => {
    setBooks(getBooks())
    // Focus input on mount
    inputRef.current?.focus()
  }, [])

  // Search when query changes
  useEffect(() => {
    if (query.trim().length >= 2) {
      const searchResults = searchBooks(books, query)
      setResults(searchResults)
    } else {
      setResults([])
    }
  }, [query, books])

  /**
   * Get icon for result type
   */
  const getResultIcon = (type) => {
    switch (type) {
      case 'book':
        return <Book className="w-5 h-5 text-slate-400" />
      case 'chapter':
        return <BookOpen className="w-5 h-5 text-slate-400" />
      case 'reflection':
        return <FileText className="w-5 h-5 text-slate-400" />
      default:
        return null
    }
  }

  /**
   * Get link path for result
   */
  const getResultLink = (result) => {
    switch (result.type) {
      case 'book':
        return `/book/${result.book.id}`
      case 'chapter':
        return `/book/${result.book.id}/chapter/${result.chapter.id}`
      case 'reflection':
        return `/book/${result.book.id}/chapter/${result.chapter.id}`
      default:
        return '/'
    }
  }

  /**
   * Highlight matching text in result
   */
  const highlightMatch = (text, query) => {
    if (!query.trim()) return text
    
    const lowerText = text.toLowerCase()
    const lowerQuery = query.toLowerCase().trim()
    const index = lowerText.indexOf(lowerQuery)
    
    if (index === -1) return text
    
    return (
      <>
        {text.substring(0, index)}
        <mark className="bg-accent-200 rounded px-0.5">
          {text.substring(index, index + query.length)}
        </mark>
        {text.substring(index + query.length)}
      </>
    )
  }

  return (
    <div className="px-4 py-6">
      {/* Header with back button */}
      <header className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="touch-target flex items-center gap-2 text-slate-600 mb-4 -ml-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Tillbaka</span>
        </button>

        <h1 className="text-2xl font-bold text-slate-900">
          Sök
        </h1>
      </header>

      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Sök i böcker, kapitel och reflektioner..."
          className="w-full pl-12 pr-4 py-4 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent text-base"
        />
      </div>

      {/* Search results */}
      {query.trim().length < 2 ? (
        <div className="text-center py-12">
          <Search className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">
            Skriv minst 2 tecken för att söka
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500">
            Inga resultat för "{query}"
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">
            {results.length} {results.length === 1 ? 'resultat' : 'resultat'} för "{query}"
          </p>
          
          <ul className="space-y-3">
            {results.map((result, index) => (
              <li key={`${result.type}-${index}`}>
                <Link
                  to={getResultLink(result)}
                  className="card flex items-start gap-4 active:bg-slate-50 transition-colors"
                >
                  {/* Result type icon */}
                  <div className="pt-1 flex-shrink-0">
                    {getResultIcon(result.type)}
                  </div>
                  
                  {/* Result content */}
                  <div className="flex-1 min-w-0">
                    {/* Result type label */}
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">
                      {result.type === 'book' && 'Bok'}
                      {result.type === 'chapter' && 'Kapitel'}
                      {result.type === 'reflection' && 'Reflektion'}
                    </p>
                    
                    {/* Match text with highlighting */}
                    <p className="font-medium text-slate-900 leading-relaxed">
                      {highlightMatch(result.matchText, query)}
                    </p>
                    
                    {/* Context */}
                    <p className="text-sm text-slate-500 mt-1">
                      {result.context}
                    </p>
                    
                    {/* Show star for starred reflections */}
                    {result.type === 'reflection' && result.reflection.isStarred && (
                      <div className="flex items-center gap-1 mt-2 text-accent-600">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-xs font-medium">Stjärnmärkt</span>
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export default SearchPage
