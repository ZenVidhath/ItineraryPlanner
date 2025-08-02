// travel-planner-be/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware); // All task routes require authentication

// Create a new task for a specific trip
// POST /api/trips/:tripId/tasks
router.post('/trips/:tripId/tasks', taskController.createTask);

// Get all tasks for a specific trip
// GET /api/trips/:tripId/tasks
router.get('/trips/:tripId/tasks', taskController.getTasksByTrip);

// Update a specific task by its ID
// PUT /api/tasks/:taskId
router.put('/tasks/:taskId', taskController.updateTask);

// Delete a specific task by its ID
// DELETE /api/tasks/:taskId
router.delete('/tasks/:taskId', taskController.deleteTask);

module.exports = router;