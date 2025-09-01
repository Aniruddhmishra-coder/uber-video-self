const mongoose = require('mongoose');

// /models/balcklistToken.model.js

const BlacklistTokenSchema = new mongoose.Schema({
    token: { type: String, 
        required: true, 
        unique: true, 
        index: true 
    },
    // createdAt field with TTL: MongoDB will automatically remove documents
    // 24 hours (86400 seconds) after this timestamp
    createdAt: { 
        type: Date, 
        default: Date.now, 
        expires: 60 * 60 * 24 
    }
});

module.exports = mongoose.model('BlacklistToken', BlacklistTokenSchema);