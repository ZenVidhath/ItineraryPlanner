// travel-planner-be/routes/tripRoutes.js
const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const protect = require('../middleware/authMiddleware');
const itineraryController = require('../controllers/itineraryController');


router.post('/', protect, tripController.createTrip);
router.get('/', protect, tripController.getTrips);
router.get('/:id', protect, tripController.getTripDetails);
router.post('/:id/members', protect, tripController.addMember);
router.get('/:id/members', protect, tripController.getMembers);

// Itinerary-specific routes nested under /api/trips/:id
router.post('/:id/itineraries', protect, itineraryController.createItineraryItem);
router.get('/:id/itineraries', protect, itineraryController.getItineraryItems);

// IMPORTANT: THESE ROUTES NEED TRIP ID IN THE PATH FOR CLARITY AND CONSISTENCY
// If this router is mounted at /api/trips, then the full path for these
// will be /api/trips/:tripId/itineraries/:itemId
// The controller will need to use req.params.tripId
router.put('/:tripId/itineraries/:itemId', protect, itineraryController.updateItineraryItem); // ADDED PROTECT and :tripId
router.delete('/:tripId/itineraries/:itemId', protect, itineraryController.deleteItineraryItem); // ADDED PROTECT and :tripId


module.exports = router;