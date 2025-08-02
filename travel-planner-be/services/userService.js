// travel-planner-be/services/userService.js
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const userService = {
    /**
     * Finds a user by their username or email.
     * @param {string} identifier - username or email
     * @returns {Promise<Object|null>} User object if found, null otherwise.
     */
    findByUsernameOrEmail: async (identifier) => {
        const query = `SELECT id, username, email, password_hash FROM users WHERE username = ? OR email = ?`;
        const [rows] = await pool.execute(query, [identifier, identifier]);
        return rows.length > 0 ? rows[0] : null;
    },

    /**
     * Creates a new user.
     * @param {string} username
     * @param {string} email
     * @param {string} password - plain text password
     * @returns {Promise<Object>} Insert result containing insertId.
     */
    createUser: async (username, email, password) => {
        const hashedPassword = await bcrypt.hash(password, 10); // Hash password with salt rounds 10
        const query = `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`;
        const [result] = await pool.execute(query, [username, email, hashedPassword]);
        return result;
    },

    // travel-planner-be/services/userService.js (add this function)
// ... (existing findByUsernameOrEmail, createUser)

/**
 * Finds a user by their username.
 * @param {string} username
 * @returns {Promise<Object|null>} User object (id, username, email) if found, null otherwise.
 */
findByUsername: async (username) => {
    const query = `SELECT id, username, email FROM users WHERE username = ?`;
    const [rows] = await pool.execute(query, [username]);
    return rows.length > 0 ? rows[0] : null;
}
};

module.exports = userService;