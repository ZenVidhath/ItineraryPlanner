// travel-planner-be/controllers/tripController.js
const tripService = require('../services/tripService');
const userService = require('../services/userService'); 
const pool = require('../config/db')

const tripController = {
    createTrip: async (req, res) => {
        const { name, description, start_date, end_date } = req.body;
        const creator_id = req.user.id; // Get user ID from authenticated request

        if (!name || !start_date || !end_date) {
            return res.status(400).json({ message: 'Trip name, start date, and end date are required.' });
        }

        if (new Date(start_date) > new Date(end_date)) {
            return res.status(400).json({ message: 'Start date cannot be after end date.' });
        }

        try {
            const result = await tripService.createTrip({ name, description, start_date, end_date, creator_id });
            if (result.success) {
                res.status(201).json({ message: 'Trip created successfully!', tripId: result.tripId });
            } else {
                res.status(500).json({ message: 'Failed to create trip.' });
            }
        } catch (error) {
            console.error('Error creating trip:', error);
            res.status(500).json({ message: 'Server error during trip creation.', error: error.message });
        }
    },

    getTrips: async (req, res) => {
        const userId = req.user.id; // Get user ID from authenticated request

        try {
            const trips = await tripService.getTripsByUserId(userId);
            res.status(200).json(trips);
        } catch (error) {
            console.error('Error fetching trips:', error);
            res.status(500).json({ message: 'Server error fetching trips.', error: error.message });
        }
    },

    getTripDetails: async (req, res) => {
        const tripId = req.params.id;
        const userId = req.user.id;

        try {
            const trip = await tripService.getTripById(tripId);

            if (!trip) {
                return res.status(404).json({ message: 'Trip not found.' });
            }

            // Optional: Verify if the current user is a member of this trip
            const [memberRows] = await pool.execute(
                `SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?`,
                [tripId, userId]
            );
            if (memberRows.length === 0) {
                return res.status(403).json({ message: 'Not authorized to view this trip.' });
            }

            res.status(200).json(trip);
        } catch (error) {
            console.error('Error fetching trip details:', error);
            res.status(500).json({ message: 'Server error fetching trip details.', error: error.message });
        }
    },
    addMember: async (req, res) => {
    const tripId = req.params.id; // From URL: /api/trips/:id/members
    const { usernameOrEmail } = req.body; // User to invite
    const currentUserId = req.user.id; // User doing the inviting

    if (!usernameOrEmail) {
        return res.status(400).json({ message: 'Username or email is required to invite.' });
    }

    try {
        // First, check if the current user is the trip creator or a member (for now, let's allow any member to invite)
        const isMember = await tripService.isTripMember(tripId, currentUserId);
        if (!isMember) {
            return res.status(403).json({ message: 'Not authorized to add members to this trip.' });
        }

        // Find the user to be invited
        const invitedUser = await userService.findByUsernameOrEmail(usernameOrEmail);
        if (!invitedUser) {
            return res.status(404).json({ message: 'User not found. Please ensure the user is registered.' });
        }

        // Prevent inviting themselves
        if (invitedUser.id === currentUserId) {
            return res.status(400).json({ message: 'You are already a member of this trip.' });
        }

        // Check if already a member
        const alreadyMember = await tripService.isTripMember(tripId, invitedUser.id);
        if (alreadyMember) {
            return res.status(400).json({ message: `${invitedUser.username} is already a member of this trip.` });
        }

        // Add to trip_members
        const result = await tripService.addMemberToTrip(tripId, invitedUser.id);

        if (result.affectedRows > 0) {
            // Log activity
            const [activityLogResult] = await pool.execute(
                `INSERT INTO activity_logs (trip_id, user_id, activity_type, description)
                 VALUES (?, ?, ?, ?)`,
                [tripId, currentUserId, 'MEMBER_ADDED', `${req.user.username} invited ${invitedUser.username} to the trip.`]
            );

            res.status(200).json({ message: `${invitedUser.username} added to trip successfully!` });
        } else {
            res.status(200).json({ message: `${invitedUser.username} is already a member (no new insertion).` });
        }
    } catch (error) {
        console.error('Error adding member to trip:', error);
        res.status(500).json({ message: 'Server error adding member.', error: error.message });
    }
},

getMembers: async (req, res) => {
    const tripId = req.params.id;
    const currentUserId = req.user.id; // User making the request

    try {
        // First, ensure the current user is a member of this trip
        const isMember = await tripService.isTripMember(tripId, currentUserId);
        if (!isMember) {
            return res.status(403).json({ message: 'Not authorized to view members of this trip.' });
        }

        const members = await tripService.getTripMembers(tripId);
        res.status(200).json(members);
    } catch (error) {
        console.error('Error fetching trip members:', error);
        res.status(500).json({ message: 'Server error fetching trip members.', error: error.message });
    }
}
};

module.exports = tripController;