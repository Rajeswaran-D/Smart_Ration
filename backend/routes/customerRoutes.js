const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes with authMiddleware and require CUSTOMER role
router.use(authMiddleware(['CUSTOMER']));

router.get('/profile', customerController.getProfile);
router.get('/orders', customerController.getOrders);
router.post('/book-slot', customerController.bookSlot);
router.post('/place-order', customerController.placeOrder);

module.exports = router;
