const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes with authMiddleware and require EMPLOYEE role
router.use(authMiddleware(['EMPLOYEE']));

router.get('/verify-card/:cardId', employeeController.verifyCard);
router.get('/pending-orders/:cardId', employeeController.getPendingOrders);
router.get('/shop-orders', employeeController.getShopOrders);
router.get('/customers', employeeController.getCustomers);
router.post('/process-order', employeeController.processOrder);

module.exports = router;
