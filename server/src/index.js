// ─── User Master — Express API Server (TiDB) ─────────────────────────────────
require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const userRoutes   = require('./routes/userRoutes');
const { testConnection } = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => {
  res.json({
    success:  true,
    message:  'User Master API is running',
    database: 'TiDB Cloud',
    version:  '2.0.0',
    endpoints: {
      'GET    /api/users':      'List + Search + Filter + Pagination',
      'GET    /api/users/:id':  'Single user detail',
      'POST   /api/users':      'Create user',
      'PUT    /api/users/:id':  'Full update',
      'PATCH  /api/users/:id':  'Partial update (status toggle etc.)',
      'DELETE /api/users/:id':  'Delete user',
    },
  });
});

app.use('/api/users', userRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Start
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`\n User Master API running on port ${PORT}`);
  await testConnection();
  console.log(' Ready.\n');
});

module.exports = app;
