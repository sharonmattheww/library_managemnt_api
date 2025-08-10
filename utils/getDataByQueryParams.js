import { data } from '../data/data.js';

/**
 * Parse query string from URL
 * @param {string} url - The full URL or query string
 * @returns {Object} - Parsed query parameters
 */
export const parseQueryParams = (url) => {
    try {
        const urlObj = new URL(url, 'http://localhost');
        const params = {};
        
        urlObj.searchParams.forEach((value, key) => {
            // Handle multiple values for same parameter
            if (params[key]) {
                if (Array.isArray(params[key])) {
                    params[key].push(value);
                } else {
                    params[key] = [params[key], value];
                }
            } else {
                params[key] = value;
            }
        });
        
        return params;
    } catch (error) {
        // If URL parsing fails, try to parse as query string
        const queryString = url.startsWith('?') ? url.slice(1) : url;
        const params = {};
        
        if (queryString) {
            queryString.split('&').forEach(param => {
                const [key, value] = param.split('=');
                if (key) {
                    const decodedKey = decodeURIComponent(key);
                    const decodedValue = value ? decodeURIComponent(value) : '';
                    
                    if (params[decodedKey]) {
                        if (Array.isArray(params[decodedKey])) {
                            params[decodedKey].push(decodedValue);
                        } else {
                            params[decodedKey] = [params[decodedKey], decodedValue];
                        }
                    } else {
                        params[decodedKey] = decodedValue;
                    }
                }
            });
        }
        
        return params;
    }
};

/**
 * Filter books by genre
 * @param {Array} books - Array of books to filter
 * @param {string} genre - Genre to filter by
 * @returns {Array} - Filtered books
 */
export const filterByGenre = (books, genre) => {
    if (!genre) return books;
    
    return books.filter(book => 
        book.genre.toLowerCase().includes(genre.toLowerCase())
    );
};

/**
 * Filter books by author
 * @param {Array} books - Array of books to filter
 * @param {string} author - Author to filter by
 * @returns {Array} - Filtered books
 */
export const filterByAuthor = (books, author) => {
    if (!author) return books;
    
    return books.filter(book => 
        book.author.toLowerCase().includes(author.toLowerCase())
    );
};

/**
 * Search books by title
 * @param {Array} books - Array of books to search
 * @param {string} title - Title to search for
 * @returns {Array} - Filtered books
 */
export const searchByTitle = (books, title) => {
    if (!title) return books;
    
    return books.filter(book => 
        book.title.toLowerCase().includes(title.toLowerCase())
    );
};

/**
 * Filter books by publication year
 * @param {Array} books - Array of books to filter
 * @param {string|number} year - Year to filter by
 * @returns {Array} - Filtered books
 */
export const filterByYear = (books, year) => {
    if (!year) return books;
    
    const targetYear = parseInt(year);
    return books.filter(book => {
        const bookYear = new Date(book.publishedDate).getFullYear();
        return bookYear === targetYear;
    });
};

/**
 * Filter books by date range
 * @param {Array} books - Array of books to filter
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @returns {Array} - Filtered books
 */
export const filterByDateRange = (books, startDate, endDate) => {
    if (!startDate && !endDate) return books;
    
    return books.filter(book => {
        const bookDate = new Date(book.publishedDate);
        
        if (startDate && endDate) {
            return bookDate >= new Date(startDate) && bookDate <= new Date(endDate);
        } else if (startDate) {
            return bookDate >= new Date(startDate);
        } else if (endDate) {
            return bookDate <= new Date(endDate);
        }
        
        return true;
    });
};

/**
 * Filter books by ISBN
 * @param {Array} books - Array of books to filter
 * @param {string} isbn - ISBN to search for
 * @returns {Array} - Filtered books
 */
export const filterByIsbn = (books, isbn) => {
    if (!isbn) return books;
    
    return books.filter(book => 
        book.isbn.includes(isbn)
    );
};

/**
 * Sort books by specified field
 * @param {Array} books - Array of books to sort
 * @param {string} sortBy - Field to sort by (title, author, publishedDate, genre)
 * @param {string} order - Sort order (asc, desc)
 * @returns {Array} - Sorted books
 */
export const sortBooks = (books, sortBy, order = 'asc') => {
    if (!sortBy) return books;
    
    const sortedBooks = [...books].sort((a, b) => {
        let valueA, valueB;
        
        switch (sortBy.toLowerCase()) {
            case 'title':
                valueA = a.title.toLowerCase();
                valueB = b.title.toLowerCase();
                break;
            case 'author':
                valueA = a.author.toLowerCase();
                valueB = b.author.toLowerCase();
                break;
            case 'publisheddate':
            case 'date':
                valueA = new Date(a.publishedDate);
                valueB = new Date(b.publishedDate);
                break;
            case 'genre':
                valueA = a.genre.toLowerCase();
                valueB = b.genre.toLowerCase();
                break;
            default:
                return 0;
        }
        
        if (valueA < valueB) return order === 'desc' ? 1 : -1;
        if (valueA > valueB) return order === 'desc' ? -1 : 1;
        return 0;
    });
    
    return sortedBooks;
};

/**
 * Paginate books array
 * @param {Array} books - Array of books to paginate
 * @param {number} page - Page number (1-based)
 * @param {number} limit - Number of items per page
 * @returns {Object} - Pagination result
 */
export const paginateBooks = (books, page = 1, limit = 10) => {
    const totalItems = books.length;
    const totalPages = Math.ceil(totalItems / limit);
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
        data: books.slice(startIndex, endIndex),
        pagination: {
            currentPage,
            totalPages,
            totalItems,
            itemsPerPage: limit,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1,
            nextPage: currentPage < totalPages ? currentPage + 1 : null,
            prevPage: currentPage > 1 ? currentPage - 1 : null
        }
    };
};

/**
 * Main function to get data by query parameters
 * @param {string} url - The full URL or query string
 * @returns {Object} - Response object with filtered and sorted data
 */
export const getDataByQueryParams = (url) => {
    try {
        const queryParams = parseQueryParams(url);
        let filteredBooks = [...data];
        
        // Apply filters
        if (queryParams.genre) {
            filteredBooks = filterByGenre(filteredBooks, queryParams.genre);
        }
        
        if (queryParams.author) {
            filteredBooks = filterByAuthor(filteredBooks, queryParams.author);
        }
        
        if (queryParams.title || queryParams.search) {
            const searchTerm = queryParams.title || queryParams.search;
            filteredBooks = searchByTitle(filteredBooks, searchTerm);
        }
        
        if (queryParams.year) {
            filteredBooks = filterByYear(filteredBooks, queryParams.year);
        }
        
        if (queryParams.startDate || queryParams.endDate) {
            filteredBooks = filterByDateRange(filteredBooks, queryParams.startDate, queryParams.endDate);
        }
        
        if (queryParams.isbn) {
            filteredBooks = filterByIsbn(filteredBooks, queryParams.isbn);
        }
        
        // Apply sorting
        if (queryParams.sortBy) {
            filteredBooks = sortBooks(filteredBooks, queryParams.sortBy, queryParams.order);
        }
        
        // Apply pagination
        let result = { data: filteredBooks };
        if (queryParams.page || queryParams.limit) {
            const page = parseInt(queryParams.page) || 1;
            const limit = parseInt(queryParams.limit) || 10;
            result = paginateBooks(filteredBooks, page, limit);
        }
        
        return {
            success: true,
            error: null,
            ...result,
            filters: queryParams,
            totalMatches: filteredBooks.length
        };
        
    } catch (error) {
        return {
            success: false,
            error: 'Error processing query parameters',
            data: [],
            details: error.message
        };
    }
};

/**
 * Get available query parameters
 * @returns {Object} - Available query parameters and their descriptions
 */
export const getAvailableQueryParams = () => {
    return {
        filters: {
            genre: 'Filter by book genre (e.g., Fiction, Romance)',
            author: 'Filter by author name (partial match)',
            title: 'Search by book title (partial match)',
            search: 'Alternative search parameter for title',
            year: 'Filter by publication year (exact match)',
            startDate: 'Filter books published after this date (YYYY-MM-DD)',
            endDate: 'Filter books published before this date (YYYY-MM-DD)',
            isbn: 'Filter by ISBN (partial match)'
        },
        sorting: {
            sortBy: 'Sort by field (title, author, publishedDate, genre)',
            order: 'Sort order (asc, desc)'
        },
        pagination: {
            page: 'Page number (1-based)',
            limit: 'Number of items per page'
        }
    };
};

/**
 * Build query string from parameters object
 * @param {Object} params - Parameters object
 * @returns {string} - Query string
 */
export const buildQueryString = (params) => {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            if (Array.isArray(value)) {
                value.forEach(v => searchParams.append(key, v));
            } else {
                searchParams.append(key, value);
            }
        }
    });
    
    return searchParams.toString();
};

/**
 * Demo function to show usage examples
 * @returns {Array} - Array of demo results
 */
export const demo = () => {
    const examples = [
        'http://localhost:3000/books?genre=Fiction',
        'http://localhost:3000/books?author=Harper Lee',
        'http://localhost:3000/books?search=gatsby&sortBy=title&order=asc',
        'http://localhost:3000/books?year=1960&page=1&limit=5',
        'http://localhost:3000/books?startDate=1950-01-01&endDate=1970-12-31',
        'http://localhost:3000/books?genre=Fiction&author=George&sortBy=publishedDate&order=desc'
    ];
    
    return examples.map(url => ({
        url,
        queryParams: parseQueryParams(url),
        result: getDataByQueryParams(url)
    }));
};

/**
 * Validate query parameters
 * @param {Object} queryParams - Query parameters object
 * @returns {Object} - Validation result
 */
export const validateQueryParams = (queryParams) => {
    const errors = [];
    const warnings = [];
    
    // Validate pagination
    if (queryParams.page && (isNaN(queryParams.page) || parseInt(queryParams.page) < 1)) {
        errors.push('Page number must be a positive integer');
    }
    
    if (queryParams.limit && (isNaN(queryParams.limit) || parseInt(queryParams.limit) < 1)) {
        errors.push('Limit must be a positive integer');
    }
    
    // Validate sort order
    if (queryParams.order && !['asc', 'desc'].includes(queryParams.order.toLowerCase())) {
        errors.push('Order must be either "asc" or "desc"');
    }
    
    // Validate year
    if (queryParams.year && (isNaN(queryParams.year) || queryParams.year.length !== 4)) {
        errors.push('Year must be a 4-digit number');
    }
    
    // Validate dates
    if (queryParams.startDate && isNaN(Date.parse(queryParams.startDate))) {
        errors.push('Start date must be in valid date format (YYYY-MM-DD)');
    }
    
    if (queryParams.endDate && isNaN(Date.parse(queryParams.endDate))) {
        errors.push('End date must be in valid date format (YYYY-MM-DD)');
    }
    
    // Check if start date is before end date
    if (queryParams.startDate && queryParams.endDate) {
        if (new Date(queryParams.startDate) > new Date(queryParams.endDate)) {
            errors.push('Start date must be before end date');
        }
    }
    
    return {
        isValid: errors.length === 0,
        errors,
        warnings
    };
};