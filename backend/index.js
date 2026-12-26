const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const PLACEHOLDER_SECRETS = new Set([
  'your_super_secret_jwt_key_here',
  'replace-with-a-long-random-secret',
  'changeme',
  'secret'
]);

/**
 * Validate required private environment variables before booting the API.
 */
function validateEnv() {
  const issues = [];
  const dbUrl = (process.env.DATABASE_URL || '').trim();
  const jwtSecret = (process.env.JWT_SECRET || '').trim();

  if (!dbUrl || dbUrl.includes('USER:PASSWORD@')) {
    issues.push('DATABASE_URL (missing or still using template credentials)');
  }

  if (!jwtSecret || PLACEHOLDER_SECRETS.has(jwtSecret) || jwtSecret.length < 32) {
    issues.push('JWT_SECRET (missing, placeholder, or shorter than 32 characters)');
  }

  if (issues.length > 0) {
    console.error(`Environment configuration error in backend/.env:\n - ${issues.join('\n - ')}`);
    process.exit(1);
  }
}

validateEnv();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic Route for testing
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Ration API is running' });
});

// Routes
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const publicRoutes = require('./routes/publicRoutes');

app.use('/api/auth', authRoutes); // login/signup
app.use('/api/public', publicRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
