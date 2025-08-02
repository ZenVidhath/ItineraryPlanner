// travel-planner-be/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const pool = require('../config/db'); // To potentially verify user in DB

const protect = async (req, res, next) => {
    let token;

    // Check for token in headers (usually Bearer Token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Attach user to the request object (without password_hash)
            // You might want to fetch user from DB to ensure they still exist and are active
            const [rows] = await pool.execute(
                'SELECT id, username, email FROM users WHERE id = ?',
                [decoded.id]
            );

            if (rows.length === 0) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            req.user = rows[0]; // Attach user details to req.user
            next(); // Proceed to the next middleware/route handler

        } catch (error) {
            console.error('Auth middleware error:', error.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = protect;