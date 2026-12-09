const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please write your full name"]
    },
    email: {
        type: String,
        required: [true, "Please write your email address"],
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "Please set a secure password"],
        minlength: [6, "Password must be at least 6 characters long"]
    },
    role: {
        type: String,
        enum: ['customer', 'seller', 'admin'],
        default: 'customer'
    },
    resetOtp: {
        type: String
    },
    resetOtpExpiry: {
        type: Date
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
