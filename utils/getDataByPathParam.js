import { data } from '../data/data.js';

/**
 * Get book data by UUID path parameter
 * @param {string} uuid - The UUID of the book to retrieve
 * @returns {Object|null} - The book object or null if not found
 */
export const getBookByUuid = (uuid) => {
    if (!uuid) {
        return null;
    }
    
    return data.find(book => book.uuid === uuid) || null;
};

/**
 * Get books by author path parameter
 * @param {string} author - The author name to filter by
 * @returns {Array} - Array of books by the specified author
 */
export const getBooksByAuthor = (author) => {
    if (!author) {
        return [];
    }
    
    return data.filter(book => 
        book.author.toLowerCase().includes(author.toLowerCase())
    );
};

/**
 * Get books by genre path parameter
 * @param {string} genre - The genre to filter by
 * @returns {Array} - Array of books in the specified genre
 */
export const getBooksByGenre = (genre) => {
    if (!genre) {
        return [];
    }
    
    return data.filter(book => 
        book.genre.toLowerCase() === genre.toLowerCase()
    );
};

/**
 * Get books by ISBN path parameter
 * @param {string} isbn - The ISBN to search for
 * @returns {Object|null} - The book object or null if not found
 */
export const getBookByIsbn = (isbn) => {
    if (!isbn) {
        return null;
    }
    
    return data.find(book => book.isbn === isbn) || null;
};

/**
 * Get books published in a specific year
 * @param {string|number} year - The year to filter by
 * @returns {Array} - Array of books published in the specified year
 */
export const getBooksByYear = (year) => {
    if (!year) {
        return [];
    }
    
    return data.filter(book => {
        const bookYear = new Date(book.publishedDate).getFullYear();
        return bookYear === parseInt(year);
    });
};

/**
 * Extract path parameter from URL path
 * @param {string} path - The URL path (e.g., "/books/550e8400-e29b-41d4-a716-446655440101")
 * @param {string} paramName - The parameter name to extract
 * @returns {string|null} - The extracted parameter value
 */
export const extractPathParam = (path, paramName) => {
    const pathSegments = path.split('/').filter(segment => segment.length > 0);
    
    // Define route patterns
    const routePatterns = {
        'uuid': ['books', ':uuid'],
        'author': ['books', 'author', ':author'],
        'genre': ['books', 'genre', ':genre'],
        'isbn': ['books', 'isbn', ':isbn'],
        'year': ['books', 'year', ':year']
    };
    
    const pattern = routePatterns[paramName];
    if (!pattern) return null;
    
    // Find the index of the parameter in the pattern
    const paramIndex = pattern.findIndex(segment => segment.startsWith(':'));
    if (paramIndex === -1) return null;
    
    // Check if the path matches the pattern structure
    const staticSegments = pattern.filter(segment => !segment.startsWith(':'));
    const pathStaticSegments = pathSegments.filter((segment, index) => 
        index < pattern.length && !pattern[index].startsWith(':')
    );
    
    // Verify static segments match
    for (let i = 0; i < staticSegments.length; i++) {
        if (pathStaticSegments[i] !== staticSegments[i]) {
            return null;
        }
    }
    
    // Return the parameter value
    return pathSegments[paramIndex] || null;
};

/**
 * Validate UUID format
 * @param {string} uuid - The UUID to validate
 * @returns {boolean} - True if valid UUID format, false otherwise
 */
export const isValidUuid = (uuid) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
};

/**
 * Parse URL and get data based on path parameters
 * @param {string} url - The full URL or path
 * @returns {Object} - Response object with success status and data
 */
export const getDataByPathParam = (url) => {
    try {
        // Extract path from URL
        const urlObj = new URL(url, 'http://localhost');
        const path = urlObj.pathname;
        
        // Try to extract different types of parameters
        const uuid = extractPathParam(path, 'uuid');
        const author = extractPathParam(path, 'author');
        const genre = extractPathParam(path, 'genre');
        const isbn = extractPathParam(path, 'isbn');
        const year = extractPathParam(path, 'year');
        
        // Route to appropriate function based on extracted parameters
        if (uuid) {
            if (!isValidUuid(uuid)) {
                return {
                    success: false,
                    error: 'Invalid UUID format',
                    data: null
                };
            }
            
            const book = getBookByUuid(uuid);
            return {
                success: book !== null,
                error: book ? null : 'Book not found',
                data: book,
                type: 'single'
            };
        }
        
        if (author) {
            const books = getBooksByAuthor(decodeURIComponent(author));
            return {
                success: true,
                error: null,
                data: books,
                count: books.length,
                type: 'multiple'
            };
        }
        
        if (genre) {
            const books = getBooksByGenre(decodeURIComponent(genre));
            return {
                success: true,
                error: null,
                data: books,
                count: books.length,
                type: 'multiple'
            };
        }
        
        if (isbn) {
            const book = getBookByIsbn(isbn);
            return {
                success: book !== null,
                error: book ? null : 'Book not found',
                data: book,
                type: 'single'
            };
        }
        
        if (year) {
            const books = getBooksByYear(year);
            return {
                success: true,
                error: null,
                data: books,
                count: books.length,
                type: 'multiple'
            };
        }
        
        // If no parameters found, return all books
        return {
            success: true,
            error: null,
            data: data,
            count: data.length,
            type: 'all'
        };
        
    } catch (error) {
        return {
            success: false,
            error: 'Invalid URL format',
            data: null
        };
    }
};

/**
 * Get available route patterns
 * @returns {Array} - Array of available route patterns
 */
export const getAvailableRoutes = () => {
    return [
        '/books/:uuid',
        '/books/author/:author',
        '/books/genre/:genre',
        '/books/isbn/:isbn',
        '/books/year/:year'
    ];
};

/**
 * Demo function to show usage examples
 * @returns {Object} - Demo results
 */
export const demo = () => {
    const examples = [
        'http://localhost:3000/books/550e8400-e29b-41d4-a716-446655440101',
        'http://localhost:3000/books/author/Harper Lee',
        'http://localhost:3000/books/genre/Fiction',
        'http://localhost:3000/books/isbn/978-0-06-112008-4',
        'http://localhost:3000/books/year/1960'
    ];
    
    return examples.map(url => ({
        url,
        result: getDataByPathParam(url)
    }));
};