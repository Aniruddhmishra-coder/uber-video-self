const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    fullname: { 
        firstname : { type: String, required: true, minlength: [3, 'First name must be at least 3 charactesr'], maxlength: 30 },
        lastname : { type: String }  
     },
    email: { 
        type: String, 
        required: true, 
        unique: true 
    },
    password: { 
        type: String, 
        required: true,
        select: false 
    },

    socketId: { type: String  

    },    
}, { timestamps: true });

userSchema.methods.hashPassword = async function(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}

// Method to generate JWT token, expire time is mentioned here
userSchema.methods.generateAuthToken = function() {
    const token = jwt.sign({ _id: this._id, email: this.email },
        process.env.JWT_SECRET || 'your_jwt_secret',
        { expiresIn: '24h' } // token expires in 24 hours
    );
    return token;
}

const userModel = mongoose.model('user', userSchema);
module.exports = userModel;

// Added bcrypt and jwt for password hashing and token generation