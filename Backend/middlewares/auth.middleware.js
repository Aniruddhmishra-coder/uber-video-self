const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt'); 
const userService = require('../services/user.service');
const blacklistTokenModel = require('../models/blacklistToken.model');
const captainService = require('../services/captain.service');
const captainModel = require('../models/captain.model');



module.exports.authUser = async (req, res, next) => {
    
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    const isBlacklisted = await blacklistTokenModel.findOne({ token: token });
    if (isBlacklisted) {
        return res.status(401).json({ error: 'Token has been logged out. Please login again.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        const user = await userModel.findById(decoded._id);
        if (!user) {
            return res.status(401).json({ error: 'no user.' });
        }       
        req.user = user;        
        return next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token.' });
    }                           
}     


module.exports.authCaptain = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    console.log("Token in authCaptain:", token);
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }   
    
    const isBlacklisted = await blacklistTokenModel.findOne({ token: token });
    if (isBlacklisted) {
        return res.status(401).json({ error: 'Token has been logged out. Please login again.' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
        const captain = await captainModel.findById(decoded._id);  
        if (!captain) {
            return res.status(401).json({ error: 'no captain.' });
        }   
        req.captain = captain;
        return next();
    } catch (err) {
        console.log("Error in authCaptain:", err);
        res.status(401).json({ error: 'Invalid token.' });
    }   
}