const userModel = require('../models/user.model');
const userService = require('../services/user.service');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const blacklistTokenModel = require('../models/blacklistToken.model');

module.exports.registerUser = async (req, res,next) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { fullname, email, password } = req.body;

    const isUserAlreadyExist = await userModel.findOne({ email });
    if (isUserAlreadyExist) {
        return res.status(409).json({ error: 'User with this email already exists' });
    }
    const hashedPassword = await userModel.prototype.hashPassword(password);

    const user = await userService.createUser({ firstname: fullname.firstname, lastname: fullname.lastname, email, password: hashedPassword });

    const token = user.generateAuthToken();
    res.cookie('token', token, { httpOnly: true, secure: false }); // secure: true for HTTPS

    res.status(201).json({token, user: { id: user._id, email: user.email, fullname: user.fullname } });
}


module.exports.loginUser = async (req, res,next) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    const user = await userModel.findOne({ email }).select('+password');
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }   
    const token = user.generateAuthToken();
    res.cookie('token', token, { httpOnly: true, secure: false }); // secure: true for HTTPS
    res.status(200).json({ token, user: { id: user._id, email: user.email, fullname: user.fullname } });
}


module.exports.getUserProfile = async (req, res,next) => {

    res.status(200).json(req.user);
}

module.exports.logoutUser = async (req, res, next) => {
    
    
    try {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    if(!token) {
        return res.status(400).json({ error: 'No token provided' });    
    }
    //clear cookie
    res.clearCookie('token');

    //blacklist the token
    await blacklistTokenModel.create({ token });

    res.status(200).json({ message: 'Logged out successfully' });
} catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });       
}
}