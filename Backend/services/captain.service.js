const captainModel = require('../models/captain.model');

module.exports.createCaptain = async ({ firstname, lastname, email, password, vehicle }) => { 
    if (!firstname) throw new Error("Firstname is required");
    if (!email) throw new Error("Email is required");
    if (!password) throw new Error("Password is required");
    if (!vehicle) throw new Error("Vehicle details are required");

    const captain = new captainModel({
        fullname: { firstname, lastname },
        email,
        password,
        vehicle   // ✅ directly matches schema
    });

    await captain.save();
    return captain; 
};
