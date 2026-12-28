// ─── User Master — Express API Server (TiDB) ─────────────────────────────────
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const { bootstrap } = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success:  true,
    message:  'User Master API is running',
    database: 'TiDB Cloud',
    version:  '2.0.0',
    endpoints: {
      'GET    /api/users':     'List + Search + Filter + Pagination',
      'GET    /api/users/:id': 'Single user detail',
      'POST   /api/users':     'Create user',
      'PUT    /api/users/:id': 'Full update',
      'PATCH  /api/users/:id': 'Partial update',
      'DELETE /api/users/:id': 'Delete user',
    },
  });
});

// ── Routes loaded AFTER bootstrap so pool is ready ────────────────────────────
const startServer = async () => {
  // 1. Connect to TiDB + auto-create DB + table + seed
  await bootstrap();

  // 2. Load routes AFTER pool is ready
  const userRoutes = require('./routes/userRoutes');
  app.use('/api/users', userRoutes);

  // 3. 404
  app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
  });

  // 4. Global error
  app.use((error, req, res, next) => {
    console.error('Unhandled error:', error.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  });

  // 5. Listen
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n User Master API running on port ${PORT}`);
    console.log(' Ready — all endpoints live\n');
  });
};

startServer();

module.exports = app;
