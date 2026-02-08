/**
 * LocalStorage utility functions for persisting book data
 * All data is stored under the 'pagina_books' key
 */

// Storage key constant
const STORAGE_KEY = 'pagina_books';

/**
 * Get all books from localStorage
 * @returns {Array} Array of book objects, empty array if no data exists
 */
export function getBooks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

/**
 * Save books array to localStorage
 * @param {Array} books - Array of book objects to save
 */
export function saveBooks(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

/**
 * Get a single book by ID
 * @param {string} bookId - The book's unique ID
 * @returns {Object|null} The book object or null if not found
 */
export function getBookById(bookId) {
  const books = getBooks();
  return books.find(book => book.id === bookId) || null;
}

/**
 * Add a new book to storage
 * @param {Object} book - The book object to add
 * @returns {Object} The added book
 */
export function addBook(book) {
  const books = getBooks();
  books.unshift(book); // Add to beginning of array
  saveBooks(books);
  return book;
}

/**
 * Update an existing book
 * @param {string} bookId - The book's unique ID
 * @param {Object} updates - Object with properties to update
 * @returns {Object|null} The updated book or null if not found
 */
export function updateBook(bookId, updates) {
  const books = getBooks();
  const index = books.findIndex(book => book.id === bookId);
  
  if (index === -1) return null;
  
  books[index] = { ...books[index], ...updates };
  saveBooks(books);
  return books[index];
}

/**
 * Delete a book from storage
 * @param {string} bookId - The book's unique ID
 * @returns {boolean} True if deleted, false if not found
 */
export function deleteBook(bookId) {
  const books = getBooks();
  const filtered = books.filter(book => book.id !== bookId);
  
  if (filtered.length === books.length) return false;
  
  saveBooks(filtered);
  return true;
}

/**
 * Add a chapter to a book
 * @param {string} bookId - The book's unique ID
 * @param {Object} chapter - The chapter object to add
 * @returns {Object|null} The updated book or null if book not found
 */
export function addChapter(bookId, chapter) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book) return null;
  
  if (!book.chapters) {
    book.chapters = [];
  }
  
  book.chapters.push(chapter);
  saveBooks(books);
  return book;
}

/**
 * Update a chapter in a book
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @param {Object} updates - Object with properties to update
 * @returns {Object|null} The updated chapter or null if not found
 */
export function updateChapter(bookId, chapterId, updates) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return null;
  
  const chapterIndex = book.chapters.findIndex(c => c.id === chapterId);
  if (chapterIndex === -1) return null;
  
  book.chapters[chapterIndex] = { ...book.chapters[chapterIndex], ...updates };
  saveBooks(books);
  return book.chapters[chapterIndex];
}

/**
 * Delete a chapter from a book
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @returns {boolean} True if deleted, false if not found
 */
export function deleteChapter(bookId, chapterId) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return false;
  
  const originalLength = book.chapters.length;
  book.chapters = book.chapters.filter(c => c.id !== chapterId);
  
  if (book.chapters.length === originalLength) return false;
  
  saveBooks(books);
  return true;
}

/**
 * Add a reflection to a chapter
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @param {Object} reflection - The reflection object to add
 * @returns {Object|null} The updated chapter or null if not found
 */
export function addReflection(bookId, chapterId, reflection) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return null;
  
  const chapter = book.chapters.find(c => c.id === chapterId);
  if (!chapter) return null;
  
  if (!chapter.reflections) {
    chapter.reflections = [];
  }
  
  // Add to beginning so newest appears first
  chapter.reflections.unshift(reflection);
  saveBooks(books);
  return chapter;
}

/**
 * Update a reflection in a chapter
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @param {string} reflectionId - The reflection's unique ID
 * @param {Object} updates - Object with properties to update
 * @returns {Object|null} The updated reflection or null if not found
 */
export function updateReflection(bookId, chapterId, reflectionId, updates) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return null;
  
  const chapter = book.chapters.find(c => c.id === chapterId);
  if (!chapter || !chapter.reflections) return null;
  
  const reflectionIndex = chapter.reflections.findIndex(r => r.id === reflectionId);
  if (reflectionIndex === -1) return null;
  
  chapter.reflections[reflectionIndex] = { 
    ...chapter.reflections[reflectionIndex], 
    ...updates 
  };
  saveBooks(books);
  return chapter.reflections[reflectionIndex];
}

/**
 * Delete a reflection from a chapter
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @param {string} reflectionId - The reflection's unique ID
 * @returns {boolean} True if deleted, false if not found
 */
export function deleteReflection(bookId, chapterId, reflectionId) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return false;
  
  const chapter = book.chapters.find(c => c.id === chapterId);
  if (!chapter || !chapter.reflections) return false;
  
  const originalLength = chapter.reflections.length;
  chapter.reflections = chapter.reflections.filter(r => r.id !== reflectionId);
  
  if (chapter.reflections.length === originalLength) return false;
  
  saveBooks(books);
  return true;
}

/**
 * Toggle starred status on a reflection
 * @param {string} bookId - The book's unique ID
 * @param {string} chapterId - The chapter's unique ID
 * @param {string} reflectionId - The reflection's unique ID
 * @returns {boolean|null} New starred status or null if not found
 */
export function toggleReflectionStar(bookId, chapterId, reflectionId) {
  const books = getBooks();
  const book = books.find(b => b.id === bookId);
  
  if (!book || !book.chapters) return null;
  
  const chapter = book.chapters.find(c => c.id === chapterId);
  if (!chapter || !chapter.reflections) return null;
  
  const reflection = chapter.reflections.find(r => r.id === reflectionId);
  if (!reflection) return null;
  
  reflection.isStarred = !reflection.isStarred;
  saveBooks(books);
  return reflection.isStarred;
}
