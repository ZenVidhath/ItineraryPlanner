// travel-planner-be/controllers/authController.js
const userService = require('../services/userService');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authController = {
    register: async (req, res) => {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        try {
            // Check if user already exists
            const existingUser = await userService.findByUsernameOrEmail(username);
            if (existingUser) {
                return res.status(409).json({ message: 'Username or Email already exists.' });
            }

            const result = await userService.createUser(username, email, password);
            if (result.affectedRows > 0) {
                res.status(201).json({ message: 'User registered successfully!' });
            } else {
                res.status(500).json({ message: 'Failed to register user.' });
            }
        } catch (error) {
            console.error('Error during registration:', error);
            res.status(500).json({ message: 'Server error during registration.', error: error.message });
        }
    },

    login: async (req, res) => {
        const { identifier, password } = req.body; // 'identifier' can be username or email

        if (!identifier || !password) {
            return res.status(400).json({ message: 'Identifier (username/email) and password are required.' });
        }

        try {
            const user = await userService.findByUsernameOrEmail(identifier);

            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }

            // Compare password
            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }

            // Generate JWT token
            const token = jwt.sign(
                { id: user.id, username: user.username, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: '1h' } // Token expires in 1 hour
            );

            res.status(200).json({
                message: 'Login successful!',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email
                }
            });

        } catch (error) {
            console.error('Error during login:', error);
            res.status(500).json({ message: 'Server error during login.', error: error.message });
        }
    }
};

module.exports = authController;