// ─── User Routes ──────────────────────────────────────────────────────────────
const express = require('express');
const router  = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  patchUser,
  deleteUser,
} = require('../controllers/userController');

// GET    /api/users              — list + search + filter + pagination
// POST   /api/users              — create new user
router.route('/').get(getUsers).post(createUser);

// GET    /api/users/:id          — single user detail
// PUT    /api/users/:id          — full update
// PATCH  /api/users/:id          — partial update (status toggle etc.)
// DELETE /api/users/:id          — delete
router.route('/:id').get(getUserById).put(updateUser).patch(patchUser).delete(deleteUser);

module.exports = router;
