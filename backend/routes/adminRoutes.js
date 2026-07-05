const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes with authMiddleware and require ADMIN role
router.use(authMiddleware(['ADMIN']));

router.get('/dashboard-stats', adminController.getDashboardStats);
router.get('/products', adminController.getProducts);
router.post('/products', adminController.addProduct);
router.put('/products/:id/stock', adminController.updateStock);
router.get('/employees', adminController.getEmployees);
router.put('/employees/:id', adminController.updateEmployee);
router.get('/customers', adminController.getCustomers);
router.put('/customers/:id', adminController.updateCustomer);

module.exports = router;
