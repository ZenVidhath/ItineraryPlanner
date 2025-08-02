// travel-planner-be/services/itineraryService.js
const pool = require('../config/db');

const itineraryService = {
    /**
     * Creates a new itinerary item for a given trip.
     * @param {Object} itemData - { trip_id, title, description, start_time, end_time, location, activity_type, status (optional) }
     * @returns {Promise<Object>} Insert result.
     */
    createItineraryItem: async (itemData) => {
        const { trip_id, title, description, start_time, end_time, location, activity_type } = itemData;
        // The 'status' column has a DEFAULT 'pending' so we don't need to explicitly include it here unless a non-default status is passed.
        const query = `
            INSERT INTO itineraries (trip_id, title, description, start_time, end_time, location, activity_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await pool.execute(query, [trip_id, title, description, start_time, end_time, location, activity_type]);
        return result;
    },

    /**
     * Retrieves all itinerary items for a specific trip.
     * @param {number} tripId
     * @returns {Promise<Array>} List of itinerary item objects.
     */
    getItineraryItemsByTripId: async (tripId) => {
        const query = `
            SELECT id, trip_id, title, description, start_time, end_time, location, activity_type, status, created_at, updated_at
            FROM itineraries
            WHERE trip_id = ?
            ORDER BY start_time ASC, created_at ASC
        `;
        const [rows] = await pool.execute(query, [tripId]);
        return rows;
    },

    /**
     * Retrieves a single itinerary item by its ID.
     * @param {number} itemId
     * @returns {Promise<Object|null>} Itinerary item object if found, null otherwise.
     */
    getItineraryItemById: async (itemId) => {
        const query = `SELECT id, trip_id, title, description, start_time, end_time, location, activity_type, status, created_at, updated_at FROM itineraries WHERE id = ?`;
        const [rows] = await pool.execute(query, [itemId]);
        return rows.length > 0 ? rows[0] : null;
    },

    /**
     * Updates an existing itinerary item.
     * @param {number} itemId - The ID of the item to update.
     * @param {Object} updateData - Fields to update (e.g., { title, description, status, etc. })
     * @returns {Promise<Object>} Update result.
     */
    updateItineraryItem: async (itemId, updateData) => {
        // Dynamically build the SET clause based on provided updateData
        const fields = [];
        const values = [];

        for (const key in updateData) {
            if (Object.hasOwnProperty.call(updateData, key)) {
                fields.push(`${key} = ?`);
                values.push(updateData[key]);
            }
        }

        if (fields.length === 0) {
            return { affectedRows: 0 }; // Nothing to update
        }

        const query = `
            UPDATE itineraries
            SET ${fields.join(', ')}
            WHERE id = ?
        `;
        values.push(itemId);

        const [result] = await pool.execute(query, values);
        return result;
    },

    /**
     * Deletes an itinerary item by its ID.
     * @param {number} itemId
     * @returns {Promise<Object>} Delete result.
     */
    deleteItineraryItem: async (itemId) => {
        const query = `DELETE FROM itineraries WHERE id = ?`;
        const [result] = await pool.execute(query, [itemId]);
        return result;
    }
};

module.exports = itineraryService;