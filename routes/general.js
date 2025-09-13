const express = require('express');
const axios = require('axios');
const books = require('../data/books');
const router = express.Router();

// Task 1: Get all books
router.get('/', (req, res) => {
    res.json({
        books: books,
        count: Object.keys(books).length
    });
});

// Task 2: Get book by ISBN
router.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const book = Object.values(books).find(book => book.isbn === isbn);
    
    if (!book) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    res.json(book);
});

// Task 3: Get books by author
router.get('/author/:author', (req, res) => {
    const author = req.params.author;
    const booksByAuthor = Object.values(books).filter(
        book => book.author.toLowerCase().includes(author.toLowerCase())
    );
    
    if (booksByAuthor.length === 0) {
        return res.status(404).json({
            error: 'No books found by this author'
        });
    }
    
    res.json({
        books: booksByAuthor,
        count: booksByAuthor.length
    });
});

// Task 4: Get books by title
router.get('/title/:title', (req, res) => {
    const title = req.params.title;
    const booksByTitle = Object.values(books).filter(
        book => book.title.toLowerCase().includes(title.toLowerCase())
    );
    
    if (booksByTitle.length === 0) {
        return res.status(404).json({
            error: 'No books found with this title'
        });
    }
    
    res.json({
        books: booksByTitle,
        count: booksByTitle.length
    });
});

// Task 5: Get book reviews
router.get('/:id/reviews', (req, res) => {
    const bookId = req.params.id;
    const book = books[bookId];
    
    if (!book) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    res.json({
        book: {
            title: book.title,
            author: book.author,
            isbn: book.isbn
        },
        reviews: book.reviews,
        reviewCount: Object.keys(book.reviews).length
    });
});

// Task 10: Get all books using async/await (with axios simulation)
router.get('/async/all', async (req, res) => {
    try {
        // Simulate async operation
        const getAllBooks = async () => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(books);
                }, 100);
            });
        };

        const allBooks = await getAllBooks();
        res.json({
            books: allBooks,
            count: Object.keys(allBooks).length,
            method: 'async/await'
        });
    } catch (error) {
        res.status(500).json({
            error: 'Failed to retrieve books',
            message: error.message
        });
    }
});

// Task 11: Search by ISBN using Promises
router.get('/promise/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    
    const findBookByISBN = (isbn) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const book = Object.values(books).find(book => book.isbn === isbn);
                if (book) {
                    resolve(book);
                } else {
                    reject(new Error('Book not found'));
                }
            }, 100);
        });
    };

    findBookByISBN(isbn)
        .then(book => {
            res.json({
                book: book,
                method: 'Promise'
            });
        })
        .catch(error => {
            res.status(404).json({
                error: error.message,
                method: 'Promise'
            });
        });
});

// Task 12: Search by Author using Promises
router.get('/promise/author/:author', (req, res) => {
    const author = req.params.author;
    
    const findBooksByAuthor = (author) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const booksByAuthor = Object.values(books).filter(
                    book => book.author.toLowerCase().includes(author.toLowerCase())
                );
                if (booksByAuthor.length > 0) {
                    resolve(booksByAuthor);
                } else {
                    reject(new Error('No books found by this author'));
                }
            }, 100);
        });
    };

    findBooksByAuthor(author)
        .then(booksByAuthor => {
            res.json({
                books: booksByAuthor,
                count: booksByAuthor.length,
                method: 'Promise'
            });
        })
        .catch(error => {
            res.status(404).json({
                error: error.message,
                method: 'Promise'
            });
        });
});

// Task 13: Search by Title using async/await
router.get('/async/title/:title', async (req, res) => {
    const title = req.params.title;
    
    try {
        const findBooksByTitle = async (title) => {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    const booksByTitle = Object.values(books).filter(
                        book => book.title.toLowerCase().includes(title.toLowerCase())
                    );
                    if (booksByTitle.length > 0) {
                        resolve(booksByTitle);
                    } else {
                        reject(new Error('No books found with this title'));
                    }
                }, 100);
            });
        };

        const booksByTitle = await findBooksByTitle(title);
        res.json({
            books: booksByTitle,
            count: booksByTitle.length,
            method: 'async/await'
        });
    } catch (error) {
        res.status(404).json({
            error: error.message,
            method: 'async/await'
        });
    }
});

module.exports = router;