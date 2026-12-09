const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
require('dotenv').config();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder', // बैकअप
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder'
});

router.post('/orders', async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({ message: "Amount is required" });
        }

        const options = {
            amount: Math.round(amount * 100),
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);
        return res.status(200).json(order);
    } catch (error) {
        console.error("Razorpay Error:", error.message);
        return res.status(500).json({ message: "Razorpay order creation failed", error: error.message });
    }
});

module.exports = router;
