class LibraryApp {
    constructor() {
        this.apiUrl = 'http://localhost:3000';
        this.books = [];
        this.genres = [];
        this.authors = [];
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadBooks();
    }

    setupEventListeners() {
        // Filter buttons
        document.getElementById('applyFilters').addEventListener('click', () => this.applyFilters());
        document.getElementById('clearFilters').addEventListener('click', () => this.clearFilters());
        
        // Enter key for search
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.applyFilters();
            }
        });

        // Modal events
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('bookModal').addEventListener('click', (e) => {
            if (e.target.id === 'bookModal') {
                this.closeModal();
            }
        });
    }

    async loadBooks(queryParams = '') {
        this.showLoading(true);
        this.hideError();

        try {
            const url = queryParams ? `${this.apiUrl}/books${queryParams}` : `${this.apiUrl}/books`;
            const response = await fetch(url);
            const result = await response.json();

            if (result.success) {
                this.books = result.data;
                this.displayBooks();
                this.updateBooksCount(result.data.length);
                this.populateFilters();
            } else {
                this.showError(result.error || 'Failed to load books');
            }
        } catch (error) {
            console.error('Error loading books:', error);
            this.showError('Failed to connect to the server. Make sure the server is running on port 3000.');
        } finally {
            this.showLoading(false);
        }
    }

    populateFilters() {
        // Populate genre filter
        const genres = [...new Set(this.books.map(book => book.genre))];
        const genreSelect = document.getElementById('genreFilter');
        genreSelect.innerHTML = '<option value="">All Genres</option>';
        genres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            genreSelect.appendChild(option);
        });

        // Populate author filter
        const authors = [...new Set(this.books.map(book => book.author))];
        const authorSelect = document.getElementById('authorFilter');
        authorSelect.innerHTML = '<option value="">All Authors</option>';
        authors.forEach(author => {
            const option = document.createElement('option');
            option.value = author;
            option.textContent = author;
            authorSelect.appendChild(option);
        });
    }

    displayBooks() {
        const container = document.getElementById('booksContainer');
        const noBooksFound = document.getElementById('noBooksFound');

        if (this.books.length === 0) {
            container.classList.add('hidden');
            noBooksFound.classList.remove('hidden');
            return;
        }

        container.classList.remove('hidden');
        noBooksFound.classList.add('hidden');

        container.innerHTML = this.books.map(book => this.createBookCard(book)).join('');
    }

    createBookCard(book) {
        const publishedYear = new Date(book.publishedDate).getFullYear();
        
        return `
            <div class="bg-white rounded-lg shadow-md hover:shadow-lg transition duration-300 cursor-pointer" 
                 onclick="libraryApp.showBookDetails('${book.uuid}')">
                <div class="p-6">
                    <h3 class="text-xl font-semibold text-gray-900 mb-3">${book.title}</h3>
                    
                    <div class="space-y-2 mb-4">
                        <p class="text-gray-600">
                            <i class="fas fa-user mr-2"></i>
                            <strong>Author:</strong> ${book.author}
                        </p>
                        <p class="text-gray-600">
                            <i class="fas fa-tag mr-2"></i>
                            <strong>Genre:</strong> ${book.genre}
                        </p>
                        <p class="text-gray-600">
                            <i class="fas fa-calendar mr-2"></i>
                            <strong>Published:</strong> ${publishedYear}
                        </p>
                        <p class="text-gray-600">
                            <i class="fas fa-barcode mr-2"></i>
                            <strong>ISBN:</strong> ${book.isbn}
                        </p>
                    </div>
                    
                    <div class="bg-gray-50 p-3 rounded-md">
                        <p class="text-sm text-gray-700 line-clamp-3">
                            ${book.details[0]?.summary || 'No summary available'}
                        </p>
                    </div>
                    
                    <div class="mt-4">
                        <button class="text-blue-600 hover:text-blue-800 font-medium">
                            <i class="fas fa-info-circle mr-1"></i>
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    async showBookDetails(uuid) {
        try {
            const response = await fetch(`${this.apiUrl}/books/${uuid}`);
            const result = await response.json();

            if (result.success) {
                const book = result.data;
                document.getElementById('modalTitle').textContent = book.title;
                document.getElementById('modalContent').innerHTML = this.createBookDetailsContent(book);
                document.getElementById('bookModal').classList.remove('hidden');
            } else {
                this.showError('Failed to load book details');
            }
        } catch (error) {
            console.error('Error loading book details:', error);
            this.showError('Failed to load book details');
        }
    }

    createBookDetailsContent(book) {
        const publishedDate = new Date(book.publishedDate).toLocaleDateString();
        
        return `
            <div class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <h4 class="font-semibold text-gray-700 mb-2">Book Information</h4>
                        <div class="space-y-2 text-sm">
                            <p><strong>Author:</strong> ${book.author}</p>
                            <p><strong>Genre:</strong> ${book.genre}</p>
                            <p><strong>Published:</strong> ${publishedDate}</p>
                            <p><strong>ISBN:</strong> ${book.isbn}</p>
                        </div>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-700 mb-2">UUID</h4>
                        <p class="text-sm text-gray-600 font-mono bg-gray-100 p-2 rounded">
                            ${book.uuid}
                        </p>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-semibold text-gray-700 mb-2">Summary</h4>
                    <p class="text-gray-600 text-sm leading-relaxed">
                        ${book.details[0]?.summary || 'No summary available'}
                    </p>
                </div>
                
                <div>
                    <h4 class="font-semibold text-gray-700 mb-2">Awards</h4>
                    <p class="text-gray-600 text-sm">
                        ${book.details[1]?.awards || 'No awards listed'}
                    </p>
                </div>
                
                <div class="flex gap-3 pt-4">
                    <button onclick="libraryApp.closeModal()" class="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition duration-200">
                        Close
                    </button>
                </div>
            </div>
        `;
    }

    closeModal() {
        document.getElementById('bookModal').classList.add('hidden');
    }

    applyFilters() {
        const search = document.getElementById('searchInput').value.trim();
        const genre = document.getElementById('genreFilter').value;
        const author = document.getElementById('authorFilter').value;

        const params = new URLSearchParams();
        
        if (search) params.append('search', search);
        if (genre) params.append('genre', genre);
        if (author) params.append('author', author);

        const queryString = params.toString() ? `?${params.toString()}` : '';
        this.loadBooks(queryString);
    }

    clearFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('genreFilter').value = '';
        document.getElementById('authorFilter').value = '';
        this.loadBooks();
    }

    updateBooksCount(count) {
        document.getElementById('booksCount').textContent = `Found ${count} book${count !== 1 ? 's' : ''}`;
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        if (show) {
            loading.classList.remove('hidden');
        } else {
            loading.classList.add('hidden');
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        errorText.textContent = message;
        errorDiv.classList.remove('hidden');
    }

    hideError() {
        document.getElementById('errorMessage').classList.add('hidden');
    }
}

// Initialize the app
const libraryApp = new LibraryApp();