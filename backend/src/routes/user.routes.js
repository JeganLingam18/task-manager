const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { listUsers } = require('../controllers/user.controller');

const router = express.Router();

router.get('/', authenticate, requireRole('ADMIN'), listUsers);

module.exports = router;