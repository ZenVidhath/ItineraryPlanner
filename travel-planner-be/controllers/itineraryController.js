// travel-planner-be/controllers/itineraryController.js
const itineraryService = require('../services/itineraryService');
const tripService = require('../services/tripService'); // Make sure tripService has a getTripById or similar for creator ID
const pool = require('../config/db')// To check if user is a trip member

const itineraryController = {
    createItineraryItem: async (req, res) => {
        const tripId = req.params.id; // From URL: /api/trips/:id/itineraries
        const { title, description, start_time, end_time, location, activity_type } = req.body;
        const userId = req.user.id; // Current authenticated user

        if (!title || !start_time) {
            return res.status(400).json({ message: 'Title and start time are required for an itinerary item.' });
        }

        if (end_time && new Date(start_time) > new Date(end_time)) {
            return res.status(400).json({ message: 'Start time cannot be after end time.' });
        }

        try {
            // Check if the user is a member of this trip
            const isMember = await tripService.isTripMember(tripId, userId);
            if (!isMember) {
                return res.status(403).json({ message: 'Not authorized to add itinerary items to this trip.' });
            }

            const itemData = {
                trip_id: tripId,
                title,
                description: description || null, // Allow null
                start_time,
                end_time: end_time || null, // Allow null
                location: location || null, // Allow null
                activity_type: activity_type || 'other' // Default to 'other'
                // Status defaults in DB, so no need to send here unless specified otherwise
            };

            const result = await itineraryService.createItineraryItem(itemData);
            if (result.affectedRows > 0) {
                // Log activity
                const [activityLogResult] = await pool.execute(
                    `INSERT INTO activity_logs (trip_id, user_id, activity_type, description)
                     VALUES (?, ?, ?, ?)`,
                    [tripId, userId, 'ITINERARY_ITEM_ADDED', `${req.user.username} added "${title}" to the itinerary.`]
                );
                res.status(201).json({ message: 'Itinerary item created successfully!', itemId: result.insertId });
            } else {
                res.status(500).json({ message: 'Failed to create itinerary item.' });
            }
        } catch (error) {
            console.error('Error creating itinerary item:', error);
            res.status(500).json({ message: 'Server error during itinerary item creation.', error: error.message });
        }
    },

    getItineraryItems: async (req, res) => {
        const tripId = req.params.id; // From URL: /api/trips/:id/itineraries
        const userId = req.user.id; // Current authenticated user

        try {
            // Check if the user is a member of this trip
            const isMember = await tripService.isTripMember(tripId, userId);
            if (!isMember) {
                return res.status(403).json({ message: 'Not authorized to view itinerary items for this trip.' });
            }

            const items = await itineraryService.getItineraryItemsByTripId(tripId);
            res.status(200).json(items);
        } catch (error) {
            console.error('Error fetching itinerary items:', error);
            res.status(500).json({ message: 'Server error fetching itinerary items.', error: error.message });
        }
    },

    /**
     * Updates an existing itinerary item by ID.
     * Only the trip creator can update an itinerary item.
     */
      updateItineraryItem: async (req, res) => {
        const { tripId, itemId } = req.params; // <-- CHANGED: Extract tripId and itemId
        const userId = req.user.id;
        const { title, description, start_time, end_time, location, activity_type, status } = req.body;

        try {
            const itineraryItem = await itineraryService.getItineraryItemById(itemId);
            if (!itineraryItem) {
                return res.status(404).json({ message: 'Itinerary item not found.' });
            }

            // IMPORTANT: Verify that the itemId belongs to the tripId provided in the URL
            if (Number(itineraryItem.trip_id) !== Number(tripId)) {
                return res.status(400).json({ message: 'Itinerary item does not belong to the specified trip.' });
            }

            const trip = await tripService.getTripById(tripId); // Use tripId directly from URL
            if (!trip) {
                return res.status(404).json({ message: 'Associated trip not found.' });
            }

            if (trip.creator_id !== userId) {
                return res.status(403).json({ message: 'Not authorized to update this itinerary item. Only the trip creator can.' });
            }

            const updateData = {};
            if (title !== undefined) updateData.title = title;
            if (description !== undefined) updateData.description = description;
            if (start_time !== undefined) updateData.start_time = start_time;
            if (end_time !== undefined) updateData.end_time = end_time;
            if (location !== undefined) updateData.location = location;
            if (activity_type !== undefined) updateData.activity_type = activity_type;
            if (status !== undefined) updateData.status = status;

            if (Object.keys(updateData).length === 0) {
                return res.status(400).json({ message: 'No update data provided.' });
            }

            const result = await itineraryService.updateItineraryItem(itemId, updateData);

            if (result.affectedRows > 0) {
                const updatedFields = Object.keys(updateData).join(', ');
                await pool.execute(
                    `INSERT INTO activity_logs (trip_id, user_id, activity_type, description)
                     VALUES (?, ?, ?, ?)`,
                    [tripId, userId, 'ITINERARY_ITEM_UPDATED', `${req.user.username} updated itinerary item "${itineraryItem.title}". Fields updated: ${updatedFields}.`]
                );
                res.status(200).json({ message: 'Itinerary item updated successfully!' });
            } else {
                res.status(404).json({ message: 'Itinerary item not found or no changes made.' });
            }
        } catch (error) {
            console.error('Error updating itinerary item:', error);
            res.status(500).json({ message: 'Server error updating itinerary item.', error: error.message });
        }
    },

    /**
     * Deletes an itinerary item by ID.
     * Only the trip creator can delete an itinerary item.
     */
    deleteItineraryItem: async (req, res) => {
        const { tripId, itemId } = req.params; // <-- CHANGED: Extract tripId and itemId
        const userId = req.user.id;

        try {
            const itineraryItem = await itineraryService.getItineraryItemById(itemId);
            if (!itineraryItem) {
                return res.status(404).json({ message: 'Itinerary item not found.' });
            }

            // IMPORTANT: Verify that the itemId belongs to the tripId provided in the URL
            if (Number(itineraryItem.trip_id) !== Number(tripId)) {
                return res.status(400).json({ message: 'Itinerary item does not belong to the specified trip.' });
            }

            const trip = await tripService.getTripById(tripId); // Use tripId directly from URL
            if (!trip) {
                return res.status(404).json({ message: 'Associated trip not found.' });
            }

            if (trip.creator_id !== userId) {
                return res.status(403).json({ message: 'Not authorized to delete this itinerary item. Only the trip creator can.' });
            }

            const result = await itineraryService.deleteItineraryItem(itemId);

            if (result.affectedRows > 0) {
                await pool.execute(
                    `INSERT INTO activity_logs (trip_id, user_id, activity_type, description)
                     VALUES (?, ?, ?, ?)`,
                    [tripId, userId, 'ITINERARY_ITEM_DELETED', `${req.user.username} deleted itinerary item "${itineraryItem.title}".`]
                );
                res.status(200).json({ message: 'Itinerary item deleted successfully!' });
            } else {
                res.status(404).json({ message: 'Itinerary item not found or not deleted.' });
            }
        } catch (error) {
            console.error('Error deleting itinerary item:', error);
            res.status(500).json({ message: 'Server error deleting itinerary item.', error: error.message });
        }
    }
};

module.exports = itineraryController;