const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

// Register a new Customer User
exports.register = async (req, res) => {
  try {
    const { cardId, password, name, ward, shop } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { username: cardId } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Smart Card ID already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User and Customer
    const newUser = await prisma.user.create({
      data: {
        username: cardId,
        password: hashedPassword,
        role: 'CUSTOMER',
        customer: {
          create: {
            name,
            ward: parseInt(ward),
            shopAssigned: shop
          }
        }
      },
      include: { customer: true }
    });

    res.status(201).json({ success: true, message: 'Registration successful', user: newUser });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// Login User (Customer or Admin)
exports.login = async (req, res) => {
  try {
    const { cardId, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { username: cardId },
      include: { customer: true, employee: true }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ success: true, token, user: { id: user.id, username: user.username, role: user.role, details: user.customer || user.employee || {} } });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// Employee Login
exports.employeeLogin = async (req, res) => {
  try {
    const { empId, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { username: empId },
      include: { employee: true }
    });

    if (!user || user.role !== 'EMPLOYEE') {
      return res.status(400).json({ success: false, message: 'Invalid Employee credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid Employee credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ success: true, token, employee: { id: user.id, username: user.username, details: user.employee } });
  } catch (error) {
    console.error('Employee Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during employee login' });
  }
};
