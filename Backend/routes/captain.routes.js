const captainController = require('../controllers/captain.controller');
const express = require('express');
const router = express.Router();
const {body, validationResult} = require('express-validator');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/register', [
    body('fullname.firstname').isLength({ min: 3, max: 30 }).withMessage('First name must be between 3 and 30 characters'),
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('vehicle.vehicleType').isIn(['bike', 'car', 'auto']).withMessage('Vehicle type must be bike, car, or auto'),
    body('vehicle.plate').isLength({ min: 3 }).withMessage('Plate number must be at least 3 characters'),
    body('vehicle.color').isLength({ min: 3 }).withMessage('Color must be at least 3 characters'),
    body('vehicle.capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1')
], captainController.registerCaptain);


router.post('/login', [
    body('email').isEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required')
], captainController.loginCaptain);

router.get('/profile', authMiddleware.authCaptain, captainController.getCaptainProfile);

router.get('/logout', authMiddleware.authCaptain, captainController.logoutCaptain);


module.exports = router;