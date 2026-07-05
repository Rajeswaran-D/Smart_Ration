const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');

router.get('/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    const totalCustomers = await prisma.customer.count();
    
    // Calculate limit per user based on maxStock (monthly allocation) / total users
    const productsWithLimit = products.map(p => ({
      ...p,
      limitPerUser: totalCustomers > 0 ? Math.floor(p.maxStock / totalCustomers) : p.maxStock
    }));

    res.json({ success: true, products: productsWithLimit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
