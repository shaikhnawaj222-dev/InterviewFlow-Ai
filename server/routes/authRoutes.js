const express = require('express');
const router = express.Router();
const isAuth = require('../middleware/authMiddleware');
const { register, login, getCurrentUser } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.get('/me', isAuth, getCurrentUser);

module.exports = router;