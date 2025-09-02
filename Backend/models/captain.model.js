const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const captainSchema = new mongoose.Schema({
    fullname: { 
        firstname : { type: String, required: true, minlength: [3, 'First name must be at least 3 charactesr'], maxlength: 30 },
        lastname : { type: String }  
     },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, 'email is invalid, please enter vald email address'],
    },
    password: {
        type: String,   
        required: true,
        select: false
    },
    socketId: { type: String },

    status: { 
        type: String, 
        enum: ['active', 'inactive'], 
        default: 'inactive' },

    vehicle: {
        vehicleType:{
            type: String,
            required: true,
            enum: ['bike', 'car', 'auto'],
        },
        plate: {
            type: String,
            required: true,
            minlength: [3, 'Plate number must be at least 3 characters'],
        },
        color: { 
            type: String,
            required: true,
            minlength: [3, 'Color must be at least 3 characters'],
        },
        capacity: { 
            type: Number,
            required: true,
            min: [1, 'Capacity must be at least 1'],
        }
    },

    location: {
        lat: { type: Number },
        lng: { type: Number }
    }
})

captainSchema.methods.hashPassword = async function(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

captainSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}

captainSchema.methods.generateAuthToken = function() {
    const token = jwt.sign({ _id: this._id, email: this.email },
        process.env.JWT_SECRET || 'your_jwt_secret',
        { expiresIn: '24h' } // token expires in 24 hours
    );
    return token;
}   

const captainModel = mongoose.model('captain', captainSchema);
module.exports = captainModel;