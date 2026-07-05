const prisma = require('../utils/prisma');

// Get Customer Profile & Quota
exports.getProfile = async (req, res) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { userId: req.user.userId },
      include: {
        user: { select: { username: true, createdAt: true } }
      }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer profile not found' });
    }

    // Determine booking group if not manually assigned
    const bookingGroup = customer.bookingGroup || ((customer.id % 4) + 1);
    
    // Calculate permitted days based on group
    const permittedDays = {
      1: { start: 1, end: 5 },
      2: { start: 6, end: 10 },
      3: { start: 11, end: 15 },
      4: { start: 16, end: 20 }
    }[bookingGroup];

    res.json({ success: true, customer: { ...customer, bookingGroup, permittedDays } });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get Customer Orders History
exports.getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.userId },
      include: {
        orderItems: {
          include: { product: { select: { name: true, category: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Get Orders Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Book Time Slot (Generate Token)
exports.bookSlot = async (req, res) => {
  try {
    const { date, time } = req.body; 
    
    // Fetch customer to determine group
    const customer = await prisma.customer.findUnique({ where: { userId: req.user.userId } });
    const bookingGroup = customer.bookingGroup || ((customer.id % 4) + 1);
    
    const permittedDays = {
      1: { start: 1, end: 5 },
      2: { start: 6, end: 10 },
      3: { start: 11, end: 15 },
      4: { start: 16, end: 20 }
    }[bookingGroup];

    const selectedDate = new Date(date).getDate();

    if (selectedDate < permittedDays.start || selectedDate > permittedDays.end) {
      return res.status(400).json({ 
        success: false, 
        message: `Your designated booking window is from the ${permittedDays.start}th to the ${permittedDays.end}th of the month.` 
      });
    }

    const token = `TKN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const updatedCustomer = await prisma.customer.update({
      where: { userId: req.user.userId },
      data: { activeToken: `${token}|${date}|${time}` }
    });

    res.json({ success: true, message: 'Slot booked successfully', token, customer: updatedCustomer });
  } catch (error) {
    console.error('Book Slot Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Place Order (Book Items)
exports.placeOrder = async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity, price }]
    
    const receiptNum = `ORD-${Date.now()}`;
    let totalAmount = 0;
    let totalQty = 0;

    items.forEach(item => {
      totalAmount += item.quantity * item.price;
      totalQty += item.quantity;
    });

    const customer = await prisma.customer.findUnique({ where: { userId: req.user.userId } });
    if (customer.remainingQuota < totalQty) {
      return res.status(400).json({ success: false, message: 'Monthly quota exceeded' });
    }

    const order = await prisma.order.create({
      data: {
        receiptNum,
        userId: req.user.userId,
        employeeId: 0, // 0 for self-booked until employee processes it
        totalAmount,
        paymentStatus: 'PENDING',
        orderItems: {
          create: items.map(i => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price
          }))
        }
      },
      include: { orderItems: true }
    });

    res.json({ success: true, message: 'Order booked successfully! Visit shop for pickup.', order });
  } catch (error) {
    console.error('Place Order Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
