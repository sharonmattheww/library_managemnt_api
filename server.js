import http from 'http';
import url from 'url';
import { getDataByPathParam } from './utils/getDataByPathParam.js';
import { getDataByQueryParams } from './utils/getDataByQueryParams.js';
import { sendJSONResponse } from './utils/sendJSONResponse.js';

const PORT = 3000;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // Handle CORS preflight
    if (method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.statusCode = 204;
        res.end();
        return;
    }

    // Only handle GET requests
    if (method !== 'GET') {
        sendJSONResponse(res, 405, {
            success: false,
            error: 'Method not allowed'
        });
        return;
    }

    try {
        // Root endpoint - API info
        if (pathname === '/') {
            sendJSONResponse(res, 200, {
                success: true,
                message: 'Library Management API',
                version: '1.0.0',
                endpoints: {
                    'GET /books': 'Get all books with query parameters',
                    'GET /books/:uuid': 'Get book by UUID',
                    'GET /books/author/:author': 'Get books by author',
                    'GET /books/genre/:genre': 'Get books by genre',
                    'GET /books/isbn/:isbn': 'Get book by ISBN',
                    'GET /books/year/:year': 'Get books by year'
                },
                examples: {
                    'Query params': '/books?genre=Fiction&author=Harper&sortBy=title',
                    'Path params': '/books/550e8400-e29b-41d4-a716-446655440101'
                }
            });
            return;
        }

        // Handle /books routes
        if (pathname.startsWith('/books')) {
            // If there are query parameters, use query param handler
            if (Object.keys(parsedUrl.query).length > 0) {
                const result = getDataByQueryParams(req.url);
                
                if (result.success) {
                    sendJSONResponse(res, 200, result);
                } else {
                    sendJSONResponse(res, 400, result);
                }
                return;
            }

            // If no query parameters, use path param handler
            const result = getDataByPathParam(req.url);
            
            if (result.success) {
                sendJSONResponse(res, 200, result);
            } else {
                sendJSONResponse(res, 404, result);
            }
            return;
        }

        // 404 for other routes
        sendJSONResponse(res, 404, {
            success: false,
            error: 'Route not found',
            availableRoutes: [
                '/',
                '/books',
                '/books/:uuid',
                '/books/author/:author',
                '/books/genre/:genre',
                '/books/isbn/:isbn',
                '/books/year/:year'
            ]
        });

    } catch (error) {
        console.error('Server error:', error);
        sendJSONResponse(res, 500, {
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 Library Management API is ready!`);
    console.log(`\nTry these endpoints:`);
    console.log(`• http://localhost:${PORT}/`);
    console.log(`• http://localhost:${PORT}/books`);
    console.log(`• http://localhost:${PORT}/books?genre=Fiction`);
    console.log(`• http://localhost:${PORT}/books/550e8400-e29b-41d4-a716-446655440101`);
});

// Handle server shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n🛑 Server is shutting down...');
    server.close(() => {
        console.log('✅ Server closed successfully');
        process.exit(0);
    });
});