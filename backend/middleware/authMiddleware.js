const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // 1. Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: 'Access Denied. No token provided.' });
    }

    try {
        // 2. Verify token
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = verified; // Add user data to request object
        next(); // Proceed to the next middleware/route handler
    } catch (error) {
        res.status(400).json({ message: 'Invalid Token' });
    }
};

module.exports = authMiddleware;
