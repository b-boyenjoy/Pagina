/**
 * Helper utility functions for the Pagina app
 */

/**
 * Generate a unique ID using crypto.randomUUID with fallback
 * @returns {string} A unique UUID string
 */
export function generateId() {
  // Use native crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Format a timestamp for display
 * @param {string|number} timestamp - ISO string or Unix timestamp
 * @returns {string} Formatted date string in Swedish format
 */
export function formatDate(timestamp) {
  const date = new Date(timestamp);
  
  // Format: "15 jan 2024, 14:30"
  const options = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  return date.toLocaleDateString('sv-SE', options);
}

/**
 * Format a date for display without time
 * @param {string|number} timestamp - ISO string or Unix timestamp
 * @returns {string} Formatted date string without time
 */
export function formatDateShort(timestamp) {
  const date = new Date(timestamp);
  
  // Format: "15 jan 2024"
  const options = {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  };
  
  return date.toLocaleDateString('sv-SE', options);
}

/**
 * Get relative time (e.g., "2 timmar sedan")
 * @param {string|number} timestamp - ISO string or Unix timestamp
 * @returns {string} Relative time string in Swedish
 */
export function getRelativeTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just nu';
  if (diffMins < 60) return `${diffMins} min sedan`;
  if (diffHours < 24) return `${diffHours} tim sedan`;
  if (diffDays < 7) return `${diffDays} dagar sedan`;
  
  // For older dates, return the formatted date
  return formatDateShort(timestamp);
}

/**
 * Truncate text to a maximum length with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum character length
 * @returns {string} Truncated text with ellipsis if needed
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Search through books for matching text
 * Searches in book titles, chapter titles, and reflection content
 * @param {Array} books - Array of book objects
 * @param {string} query - Search query string
 * @returns {Array} Array of search results with context
 */
export function searchBooks(books, query) {
  if (!query || query.trim().length < 2) return [];
  
  const lowerQuery = query.toLowerCase().trim();
  const results = [];
  
  books.forEach(book => {
    // Search in book title
    if (book.title.toLowerCase().includes(lowerQuery)) {
      results.push({
        type: 'book',
        book: book,
        matchText: book.title,
        context: `Bok: ${book.title}`
      });
    }
    
    // Search in chapters
    if (book.chapters) {
      book.chapters.forEach(chapter => {
        // Search in chapter title
        if (chapter.title.toLowerCase().includes(lowerQuery)) {
          results.push({
            type: 'chapter',
            book: book,
            chapter: chapter,
            matchText: chapter.title,
            context: `Kapitel i "${book.title}"`
          });
        }
        
        // Search in reflections
        if (chapter.reflections) {
          chapter.reflections.forEach(reflection => {
            if (reflection.content.toLowerCase().includes(lowerQuery)) {
              results.push({
                type: 'reflection',
                book: book,
                chapter: chapter,
                reflection: reflection,
                matchText: truncateText(reflection.content, 150),
                context: `Reflektion i "${chapter.title}" (${book.title})`
              });
            }
          });
        }
      });
    }
  });
  
  return results;
}

/**
 * Get status display text and color class
 * @param {string} status - Book status: 'läser', 'avslutad', or 'pausad'
 * @returns {Object} Object with text and colorClass properties
 */
export function getStatusDisplay(status) {
  const statusMap = {
    'läser': { 
      text: 'Läser nu', 
      colorClass: 'bg-green-100 text-green-800',
      dotClass: 'bg-green-500'
    },
    'avslutad': { 
      text: 'Avslutad', 
      colorClass: 'bg-slate-100 text-slate-600',
      dotClass: 'bg-slate-400'
    },
    'pausad': { 
      text: 'Pausad', 
      colorClass: 'bg-amber-100 text-amber-800',
      dotClass: 'bg-amber-500'
    }
  };
  
  return statusMap[status] || statusMap['läser'];
}

/**
 * Count total reflections in a book
 * @param {Object} book - Book object with chapters
 * @returns {number} Total number of reflections
 */
export function countReflections(book) {
  if (!book.chapters) return 0;
  
  return book.chapters.reduce((total, chapter) => {
    return total + (chapter.reflections ? chapter.reflections.length : 0);
  }, 0);
}

/**
 * Count starred reflections in a book
 * @param {Object} book - Book object with chapters
 * @returns {number} Number of starred reflections
 */
export function countStarredReflections(book) {
  if (!book.chapters) return 0;
  
  return book.chapters.reduce((total, chapter) => {
    if (!chapter.reflections) return total;
    return total + chapter.reflections.filter(r => r.isStarred).length;
  }, 0);
}
