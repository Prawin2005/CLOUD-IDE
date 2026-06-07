const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/update-plan', authController.updatePlan);
router.post('/change-password', authController.changePassword);

module.exports = router;
