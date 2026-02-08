import { Routes, Route } from 'react-router-dom'
import BookList from './components/BookList'
import BookDetail from './components/BookDetail'
import ChapterDetail from './components/ChapterDetail'
import SearchPage from './components/SearchPage'

/**
 * Main App component
 * Handles routing between different views of the application
 */
function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header with dark blue background and orange text */}
      <header className="bg-blue-900 text-orange-500 py-4 px-6 shadow-md">
        <div className="max-w-lg mx-auto">
          <h1 className="text-2xl font-bold">Pagina</h1>
        </div>
      </header>
      
      {/* Main content container with max width for larger screens */}
      <main className="max-w-lg mx-auto">
        <Routes>
          {/* Home page - list of all books */}
          <Route path="/" element={<BookList />} />
          
          {/* Book detail view - shows chapters */}
          <Route path="/book/:bookId" element={<BookDetail />} />
          
          {/* Chapter detail view - shows reflections */}
          <Route path="/book/:bookId/chapter/:chapterId" element={<ChapterDetail />} />
          
          {/* Search page */}
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
