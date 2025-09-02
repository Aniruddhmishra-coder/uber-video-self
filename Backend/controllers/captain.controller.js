const captainModel = require('../models/captain.model');
const captainService = require('../services/captain.service');
const { validationResult } = require('express-validator');
const blacklistTokenModel = require('../models/blacklistToken.model');

module.exports.registerCaptain = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { fullname, email, password, vehicle } = req.body;
        console.log("Incoming body:", req.body);

        if (!fullname || !fullname.firstname) {
            return res.status(400).json({ error: "Fullname with firstname is required" });
        }
        if (!vehicle) {
            return res.status(400).json({ error: "Vehicle details are required" });
        }

        const isCaptainAlreadyExist = await captainModel.findOne({ email });
        if (isCaptainAlreadyExist) {
            return res.status(409).json({ error: 'Captain with this email already exists' });
        }

        const hashedPassword = await captainModel.prototype.hashPassword(password);

        const captain = await captainService.createCaptain({ 
            firstname: fullname.firstname, 
            lastname: fullname.lastname, 
            email, 
            password: hashedPassword,
            vehicle   // ✅ fixed
        });

        const token = captain.generateAuthToken();
        res.status(201).json({
            token,
            captain: {
                id: captain._id,
                email: captain.email,
                fullname: captain.fullname,
                vehicle: captain.vehicle
            }
        });
    } catch (error) {
        next(error);
    }
};


module.exports.loginCaptain = async (req, res, next) => {
    try {
        const errors = validationResult(req);   
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { email, password } = req.body;
        const captain = await captainModel.findOne({ email }).select('+password');
        if (!captain) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }   
        const isMatch = await captain.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = captain.generateAuthToken();
        res.cookie('token', token, { httpOnly: true, secure: false }); // secure: true for HTTPS
        res.status(200).json({ token, captain: { id: captain._id, email: captain.email, fullname: captain.fullname, vehicle: captain.vehicle } });
    } catch (error) {
        next(error);
    } 
}      

module.exports.getCaptainProfile = async (req, res, next) => {
    res.status(200).json(req.captain);
}

module.exports.logoutCaptain = async (req, res, next) => {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    if(!token) {
        return res.status(400).json({ error: 'No token provided' });    
    }
    await blacklistTokenModel.create({ token });
    res.clearCookie('token');
    
    res.status(200).json({ message: 'Captain logged out successfully' });
}