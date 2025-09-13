const express = require('express');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { authenticateToken, authenticateSession } = require('../middleware/auth');
const books = require('../data/books');
const router = express.Router();

// Task 6: Register new user
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({
                error: 'Username and password are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters long'
            });
        }

        const user = await User.register(username, password);
        const token = generateToken({ username: user.username });
        
        res.status(201).json({
            message: 'User registered successfully',
            user: user,
            token: token
        });
    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

// Task 7: Login user
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({
                error: 'Username and password are required'
            });
        }

        const user = await User.login(username, password);
        const token = generateToken({ username: user.username });
        
        // Set session
        req.session.user = {
            username: user.username
        };
        
        res.json({
            message: 'Login successful',
            user: user,
            token: token
        });
    } catch (error) {
        res.status(401).json({
            error: error.message
        });
    }
});

// Logout user
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                error: 'Could not log out'
            });
        }
        res.json({
            message: 'Logged out successfully'
        });
    });
});

// Task 8: Add/Modify book review (JWT Authentication)
router.put('/books/:id/review', authenticateToken, (req, res) => {
    const bookId = req.params.id;
    const { review, rating } = req.body;
    const username = req.user.username;
    
    if (!books[bookId]) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    if (!review || !rating) {
        return res.status(400).json({
            error: 'Review and rating are required'
        });
    }
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({
            error: 'Rating must be between 1 and 5'
        });
    }
    
    // Add/Update review
    books[bookId].reviews[username] = {
        review: review,
        rating: parseInt(rating),
        username: username,
        timestamp: new Date().toISOString()
    };
    
    res.json({
        message: 'Review added/updated successfully',
        book: {
            title: books[bookId].title,
            author: books[bookId].author
        },
        review: books[bookId].reviews[username]
    });
});

// Task 8: Add/Modify book review (Session Authentication)
router.put('/session/books/:id/review', authenticateSession, (req, res) => {
    const bookId = req.params.id;
    const { review, rating } = req.body;
    const username = req.session.user.username;
    
    if (!books[bookId]) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    if (!review || !rating) {
        return res.status(400).json({
            error: 'Review and rating are required'
        });
    }
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({
            error: 'Rating must be between 1 and 5'
        });
    }
    
    // Add/Update review
    books[bookId].reviews[username] = {
        review: review,
        rating: parseInt(rating),
        username: username,
        timestamp: new Date().toISOString()
    };
    
    res.json({
        message: 'Review added/updated successfully',
        book: {
            title: books[bookId].title,
            author: books[bookId].author
        },
        review: books[bookId].reviews[username]
    });
});

// Task 9: Delete book review (JWT Authentication)
router.delete('/books/:id/review', authenticateToken, (req, res) => {
    const bookId = req.params.id;
    const username = req.user.username;
    
    if (!books[bookId]) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    if (!books[bookId].reviews[username]) {
        return res.status(404).json({
            error: 'Review not found or you do not have permission to delete this review'
        });
    }
    
    // Delete review
    delete books[bookId].reviews[username];
    
    res.json({
        message: 'Review deleted successfully',
        book: {
            title: books[bookId].title,
            author: books[bookId].author
        }
    });
});

// Task 9: Delete book review (Session Authentication)
router.delete('/session/books/:id/review', authenticateSession, (req, res) => {
    const bookId = req.params.id;
    const username = req.session.user.username;
    
    if (!books[bookId]) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }
    
    if (!books[bookId].reviews[username]) {
        return res.status(404).json({
            error: 'Review not found or you do not have permission to delete this review'
        });
    }
    
    // Delete review
    delete books[bookId].reviews[username];
    
    res.json({
        message: 'Review deleted successfully',
        book: {
            title: books[bookId].title,
            author: books[bookId].author
        }
    });
});

// Get current user info
router.get('/profile', authenticateToken, (req, res) => {
    res.json({
        user: req.user,
        message: 'User profile retrieved successfully'
    });
});

module.exports = router;