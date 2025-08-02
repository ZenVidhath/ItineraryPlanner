// travel-planner-be/routes/messageRoutes.js
const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware); // All message routes require authentication

// Send a new message in a trip chat
// POST /api/trips/:tripId/messages
router.post('/trips/:tripId/messages', messageController.sendMessage);

// Get all messages for a specific trip chat
// GET /api/trips/:tripId/messages
router.get('/trips/:tripId/messages', messageController.getMessages);

module.exports = router;