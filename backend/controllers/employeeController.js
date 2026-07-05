const prisma = require('../utils/prisma');

// Verify Customer Smart Card
exports.verifyCard = async (req, res) => {
  try {
    const { cardId } = req.params;

    const user = await prisma.user.findUnique({
      where: { username: cardId, role: 'CUSTOMER' },
      include: { customer: true }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    res.json({ success: true, customer: user.customer });
  } catch (error) {
    console.error('Verify Card Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// Fetch Customer Pending Orders (by card ID)
exports.getPendingOrders = async (req, res) => {
  try {
    const { cardId } = req.params;
    const user = await prisma.user.findUnique({
      where: { username: cardId, role: 'CUSTOMER' }
    });
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });

    const orders = await prisma.order.findMany({
      where: { userId: user.id, paymentStatus: 'PENDING' },
      include: { orderItems: { include: { product: true } } }
    });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Fetch ALL Pending Orders for Employee's Shop
exports.getShopOrders = async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({ where: { userId: req.user.userId } });
    
    // Find all customers assigned to this shop
    const customers = await prisma.customer.findMany({ where: { shopAssigned: employee.shopAssigned } });
    const customerUserIds = customers.map(c => c.userId);

    const orders = await prisma.order.findMany({
      where: { userId: { in: customerUserIds }, paymentStatus: 'PENDING' },
      include: { 
        orderItems: { include: { product: true } },
        user: { include: { customer: true } }
      }
    });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Fetch ALL Customers for Employee's Shop
exports.getCustomers = async (req, res) => {
  try {
    const employee = await prisma.employee.findUnique({ where: { userId: req.user.userId } });
    const customers = await prisma.customer.findMany({
      where: { shopAssigned: employee.shopAssigned },
      include: { user: { select: { username: true } } }
    });
    res.json({ success: true, customers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Fetch Customer Pending Orders
exports.getPendingOrders = async (req, res) => {
  try {
    const { cardId } = req.params;
    const user = await prisma.user.findUnique({
      where: { username: cardId, role: 'CUSTOMER' }
    });
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });

    const orders = await prisma.order.findMany({
      where: { userId: user.id, paymentStatus: 'PENDING' },
      include: { orderItems: { include: { product: true } } }
    });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Process/Approve Order
exports.processOrder = async (req, res) => {
  try {
    const { orderId } = req.body; 
    
    const orderResult = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ 
        where: { id: orderId }, 
        include: { orderItems: true } 
      });

      if (!order || order.paymentStatus === 'PAID') {
        throw new Error('Order not found or already paid');
      }

      let totalQty = 0;
      
      for (let item of order.orderItems) {
        totalQty += item.quantity;
        
        // Deduct stock
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ID ${item.productId}`);
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: product.stock - item.quantity }
        });
      }

      // Update Quota and reset token
      const customer = await tx.customer.findUnique({ where: { userId: order.userId } });
      await tx.customer.update({
        where: { userId: order.userId },
        data: { 
          remainingQuota: customer.remainingQuota - totalQty,
          activeToken: null
        }
      });

      // Update Order
      return await tx.order.update({
        where: { id: orderId },
        data: {
          employeeId: req.user.userId,
          paymentStatus: 'PAID'
        }
      });
    });

    res.json({ success: true, message: 'Order processed successfully', order: orderResult });
  } catch (error) {
    console.error('Process Order Error:', error);
    res.status(400).json({ success: false, message: error.message || 'Server error processing order' });
  }
};
