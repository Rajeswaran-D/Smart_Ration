const prisma = require('../utils/prisma');

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await prisma.customer.count();
    const totalEmployees = await prisma.employee.count();
    const totalProducts = await prisma.product.count();
    const lowStockItems = await prisma.product.count({ where: { stock: { lt: 10 } } });

    res.json({
      success: true,
      stats: { totalCustomers, totalEmployees, totalProducts, lowStockItems }
    });
  } catch (error) {
    console.error('Admin Stats Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Add Product
exports.addProduct = async (req, res) => {
  try {
    const { name, category, price, stock, minStock, maxStock, supplier } = req.body;
    
    const product = await prisma.product.create({
      data: { name, category, price: parseFloat(price), stock: parseInt(stock), minStock: parseInt(minStock), maxStock: parseInt(maxStock), supplier }
    });

    res.status(201).json({ success: true, message: 'Product added', product });
  } catch (error) {
    console.error('Add Product Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get All Products
exports.getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update Product Stock
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;
    
    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: { stock: parseInt(stock) }
    });

    res.json({ success: true, message: 'Stock updated', product });
  } catch (error) {
    console.error('Update Stock Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get All Employees
exports.getEmployees = async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({
      include: { user: { select: { username: true } } }
    });
    res.json({ success: true, employees });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update Employee Details
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, shopAssigned } = req.body;
    
    const employee = await prisma.employee.update({
      where: { id: parseInt(id) },
      data: { name, shopAssigned }
    });

    res.json({ success: true, message: 'Employee updated', employee });
  } catch (error) {
    console.error('Update Employee Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get All Customers for Admin
exports.getCustomers = async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      include: { user: { select: { username: true } } }
    });
    res.json({ success: true, customers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update Customer Booking Group
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { bookingGroup } = req.body;
    
    const customer = await prisma.customer.update({
      where: { id: parseInt(id) },
      data: { bookingGroup: bookingGroup ? parseInt(bookingGroup) : null }
    });

    res.json({ success: true, message: 'Customer booking group updated', customer });
  } catch (error) {
    console.error('Update Customer Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
