const express = require('express');
const router = express.Router();
const {body, validationResult} = require('express-validator');
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
router.post('/register', [
    body('fullname.firstname').isLength({ min: 3, max: 30 }).withMessage('First name must be between 3 and 30 characters'),
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], userController.registerUser);

router.post('/login', [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required')
], userController.loginUser);


router.get('/profile',authMiddleware.authUser,userController.getUserProfile);

//for logout
router.get('/logout', authMiddleware.authUser, userController.logoutUser);

module.exports = router;