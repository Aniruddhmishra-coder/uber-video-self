const mongoose = require('mongoose');

function ConnectToDb() {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mydatabase';
    mongoose.connect(dbUri, { })
        .then(() => console.log('Connected to MongoDB'))
        .catch(err => console.error('Could not connect to MongoDB...', err));
}

module.exports = ConnectToDb;

//"useNewUrlParser: true" is removed to remove deprecation warning
//"useUnifiedTopology: true" is also removed to remove deprecation warning