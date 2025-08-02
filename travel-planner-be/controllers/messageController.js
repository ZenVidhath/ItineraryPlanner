// travel-planner-be/controllers/messageController.js
const db = require('../config/db');

// Helper to check if a user is a member of a trip (can be moved to a common utils/service if shared across many controllers)
const isTripMember = async (tripId, userId) => {
    try {
        const [rows] = await db.execute(
            'SELECT 1 FROM trip_members WHERE trip_id = ? AND user_id = ?',
            [tripId, userId]
        );
        return rows.length > 0;
    } catch (error) {
        console.error('Error checking trip membership:', error);
        return false;
    }
};

// Helper to get trip details (needed for authorization)
const getTripById = async (tripId) => {
    try {
        const [rows] = await db.execute('SELECT * FROM trips WHERE id = ?', [tripId]);
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error('Error getting trip by ID:', error);
        return null;
    }
};


// Send a new message
exports.sendMessage = async (req, res) => {
    const { tripId } = req.params;
    const { message_text } = req.body;
    const userId = req.user.id; // Sender's user ID from JWT

    if (!message_text) {
        return res.status(400).json({ message: 'Message text cannot be empty.' });
    }

    try {
        const trip = await getTripById(tripId);
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        // Authorization: Only trip members can send messages in a trip chat
        if (!(await isTripMember(tripId, userId))) {
            return res.status(403).json({ message: 'Not authorized to send messages in this trip chat.' });
        }

        const [result] = await db.execute(
            'INSERT INTO messages (trip_id, user_id, message_text) VALUES (?, ?, ?)',
            [tripId, userId, message_text]
        );

        res.status(201).json({ message: 'Message sent successfully!', messageId: result.insertId });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ message: 'Server error while sending message.' });
    }
};

// Get messages for a specific trip
exports.getMessages = async (req, res) => {
    const { tripId } = req.params;
    const userId = req.user.id; // User fetching the messages

    try {
        const trip = await getTripById(tripId);
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        // Authorization: Only trip members can view trip chat messages
        if (!(await isTripMember(tripId, userId))) {
            return res.status(403).json({ message: 'Not authorized to view messages in this trip chat.' });
        }

        // Join with users table to get sender's username
        const [messages] = await db.execute(
            `SELECT
                m.id,
                m.trip_id,
                m.user_id,
                u.username AS sender_username, -- Use username from users table
                m.message_text,
                m.timestamp
            FROM messages m
            JOIN users u ON m.user_id = u.id
            WHERE m.trip_id = ?
            ORDER BY m.timestamp ASC`, // Order by timestamp to show chat in chronological order
            [tripId]
        );

        res.status(200).json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Server error while fetching messages.' });
    }
};

// (Optional: Add updateMessage, deleteMessage if needed, but chat usually doesn't have these)