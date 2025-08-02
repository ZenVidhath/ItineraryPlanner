// travel-planner-be/services/tripService.js
const pool = require('../config/db');

const tripService = {
    /**
     * Creates a new trip and adds the creator as a member.
     * @param {Object} tripData - { name, description, start_date, end_date, creator_id }
     * @returns {Promise<Object>} Insert result.
     */
    createTrip: async (tripData) => {
        const { name, description, start_date, end_date, creator_id } = tripData;
        const connection = await pool.getConnection(); // Get a connection from the pool
        try {
            await connection.beginTransaction(); // Start a transaction

            // Insert into trips table
            const [tripResult] = await connection.execute(
                `INSERT INTO trips (name, description, start_date, end_date, creator_id)
                 VALUES (?, ?, ?, ?, ?)`,
                [name, description, start_date, end_date, creator_id]
            );

            const tripId = tripResult.insertId;

            // Add the creator to trip_members
            await connection.execute(
                `INSERT INTO trip_members (trip_id, user_id) VALUES (?, ?)`,
                [tripId, creator_id]
            );

            await connection.commit(); // Commit the transaction
            return { success: true, tripId };
        } catch (error) {
            await connection.rollback(); // Rollback on error
            console.error("Error creating trip:", error);
            throw error; // Re-throw the error for error handling in controller
        } finally {
            connection.release(); // Release the connection back to the pool
        }
    },

    /**
     * Retrieves all trips for a specific user.
     * @param {number} userId
     * @returns {Promise<Array>} List of trip objects.
     */
    getTripsByUserId: async (userId) => {
        const query = `
            SELECT t.id, t.name, t.description, t.start_date, t.end_date, t.status, u.username as creator_username
            FROM trips t
            JOIN trip_members tm ON t.id = tm.trip_id
            JOIN users u ON t.creator_id = u.id
            WHERE tm.user_id = ?
            ORDER BY t.start_date DESC
        `;
        const [rows] = await pool.execute(query, [userId]);
        return rows;
    },

     /**
     * Retrieves details of a single trip by ID.
     * @param {number} tripId
     * @returns {Promise<Object|null>} Trip object if found, null otherwise.
     */
    getTripById: async (tripId) => {
        const query = `
            SELECT t.id, t.name, t.description, t.start_date, t.end_date, t.status, t.creator_id, u.username as creator_username
            FROM trips t
            JOIN users u ON t.creator_id = u.id
            WHERE t.id = ?
        `;
        const [rows] = await pool.execute(query, [tripId]);
        return rows.length > 0 ? rows[0] : null;
    },

    /**
 * Adds a user as a member to a trip.
 * @param {number} tripId
 * @param {number} userId
 * @returns {Promise<Object>} Insert result.
 */
addMemberToTrip: async (tripId, userId) => {
    const query = `INSERT IGNORE INTO trip_members (trip_id, user_id) VALUES (?, ?)`;
    // IGNORE will prevent error if member already exists, just won't insert duplicate
    const [result] = await pool.execute(query, [tripId, userId]);
    return result;
},

/**
 * Checks if a user is a member of a specific trip.
 * @param {number} tripId
 * @param {number} userId
 * @returns {Promise<boolean>} True if member, false otherwise.
 */
isTripMember: async (tripId, userId) => {
    const query = `SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?`;
    const [rows] = await pool.execute(query, [tripId, userId]);
    return rows.length > 0;
},

/**
 * Retrieves all members of a specific trip.
 * @param {number} tripId
 * @returns {Promise<Array>} List of member objects (id, username, email).
 */
getTripMembers: async (tripId) => {
    const query = `
        SELECT u.id, u.username, u.email
        FROM users u
        JOIN trip_members tm ON u.id = tm.user_id
        WHERE tm.trip_id = ?
    `;
    const [rows] = await pool.execute(query, [tripId]);
    return rows;
}
};

module.exports = tripService;