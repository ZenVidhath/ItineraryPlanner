// travel-planner-be/controllers/taskController.js
const db = require('../config/db'); // Your database connection pool

// Helper to check if a user is a member of a trip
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
        // Ensure creator_id is selected here if needed for frontend logic
        const [rows] = await db.execute('SELECT id, name, creator_id FROM trips WHERE id = ?', [tripId]);
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error('Error getting trip by ID:', error);
        return null;
    }
};

// Helper to get user details (to show assigned user's name/email)
const getUserById = async (userId) => {
    try {
        // IMPORTANT: Using 'username' as per your latest schema
        const [rows] = await db.execute('SELECT id, username, email FROM users WHERE id = ?', [userId]);
        return rows.length > 0 ? rows[0] : null;
    } catch (error) {
        console.error('Error getting user by ID:', error);
        return null;
    }
};

// Create a new task for a specific trip
exports.createTask = async (req, res) => {
    const { tripId } = req.params; // Task is linked to trip_id from URL
    const { description, assigned_to_user_id, due_date, status } = req.body;
    const currentUserId = req.user.id; // User creating the task

    if (!description) {
        return res.status(400).json({ message: 'Task description is required.' });
    }

    try {
        const trip = await getTripById(tripId);
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        // Authorization: Check if the current user is a member of this trip
        if (!(await isTripMember(tripId, currentUserId))) {
            return res.status(403).json({ message: 'Not authorized to add tasks to this trip.' });
        }

        // Validate assigned_to_user_id (optional, but good practice)
        if (assigned_to_user_id) {
            const assignedUser = await getUserById(assigned_to_user_id);
            if (!assignedUser) {
                return res.status(400).json({ message: 'Assigned user not found.' });
            }
            // Also check if assigned user is a member of the trip
            if (!(await isTripMember(tripId, assigned_to_user_id))) {
                return res.status(400).json({ message: 'Assigned user is not a member of this trip.' });
            }
        }

        const [result] = await db.execute(
            'INSERT INTO tasks (trip_id, description, assigned_to_user_id, due_date, status) VALUES (?, ?, ?, ?, ?)',
            [
                tripId,
                description,
                assigned_to_user_id || null, // Allow null if not assigned
                due_date || null, // Allow null if no due date
                status || 'pending' // Default status
            ]
        );

        res.status(201).json({ message: 'Task created successfully!', taskId: result.insertId });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ message: 'Server error while creating task.' });
    }
};

// Get all tasks for a specific trip
exports.getTasksByTrip = async (req, res) => {
    const { tripId } = req.params;
    const currentUserId = req.user.id;

    try {
        const trip = await getTripById(tripId);
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found.' });
        }

        // Authorization: Check if the current user is a member of this trip
        if (!(await isTripMember(tripId, currentUserId))) {
            return res.status(403).json({ message: 'Not authorized to view tasks for this trip.' });
        }

        const [tasks] = await db.execute(
            `SELECT
                t.id,
                t.trip_id,
                t.description,
                t.due_date,
                t.status,
                t.created_at,
                t.updated_at,
                t.assigned_to_user_id, -- <-- ADDED THIS LINE!
                u.username AS assigned_to_username,
                u.email AS assigned_to_email
            FROM tasks t
            LEFT JOIN users u ON t.assigned_to_user_id = u.id
            WHERE t.trip_id = ?
            ORDER BY t.created_at DESC`,
            [tripId]
        );

        res.status(200).json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ message: 'Server error while fetching tasks.' });
    }
};

// Update a specific task
exports.updateTask = async (req, res) => {
    const { taskId } = req.params;
    const { description, assigned_to_user_id, due_date, status } = req.body;
    const currentUserId = req.user.id;

    try {
        const [taskRows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
        if (taskRows.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }
        const task = taskRows[0];

        const trip = await getTripById(task.trip_id);
        if (!trip) {
            return res.status(404).json({ message: 'Associated trip not found.' });
        }

        // Authorization: Check if the current user is a member of this trip
        if (!(await isTripMember(trip.id, currentUserId))) {
            return res.status(403).json({ message: 'Not authorized to update this task.' });
        }

        // Validate assigned_to_user_id if provided
        if (assigned_to_user_id) {
            const assignedUser = await getUserById(assigned_to_user_id);
            if (!assignedUser) {
                return res.status(400).json({ message: 'Assigned user not found.' });
            }
            if (!(await isTripMember(trip.id, assigned_to_user_id))) {
                return res.status(400).json({ message: 'Assigned user is not a member of this trip.' });
            }
        }

        const [result] = await db.execute(
            'UPDATE tasks SET description = ?, assigned_to_user_id = ?, due_date = ?, status = ? WHERE id = ?',
            [
                description !== undefined ? description : task.description,
                assigned_to_user_id !== undefined ? assigned_to_user_id : task.assigned_to_user_id,
                due_date !== undefined ? due_date : task.due_date,
                status !== undefined ? status : task.status,
                taskId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Task not found or no changes made.' });
        }

        res.status(200).json({ message: 'Task updated successfully.' });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ message: 'Server error while updating task.' });
    }
};

// Delete a specific task
exports.deleteTask = async (req, res) => {
    const { taskId } = req.params;
    const currentUserId = req.user.id;

    try {
        const [taskRows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [taskId]);
        if (taskRows.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }
        const task = taskRows[0];

        const trip = await getTripById(task.trip_id);
        if (!trip) {
            return res.status(404).json({ message: 'Associated trip not found.' });
        }

        // Authorization: Only trip members can delete tasks for that trip.
        if (!(await isTripMember(trip.id, currentUserId))) {
            return res.status(403).json({ message: 'Not authorized to delete this task.' });
        }

        const [result] = await db.execute('DELETE FROM tasks WHERE id = ?', [taskId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Task not found or not deleted.' });
        }

        res.status(200).json({ message: 'Task deleted successfully.' });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ message: 'Server error while deleting task.' });
    }
};