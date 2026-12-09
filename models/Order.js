const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            name: {
                type: String,
                required: true
            },
            price: {
                type: Number,
                required: true
            },
            qty: {
                type: Number,
                required: true,
                default: 1
            },
            image: String,
            seller: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true 
            }
        }
    ],
    shippingAddress: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        city: { type: String, required: true },
        street: { type: String, required: true }
    },
    totalAmount: {
        type: Number,
        required: true
    },
    paymentMode: {
        type: String,
        enum: ['COD', 'Card', 'UPI', 'NetBanking'], 
        default: 'COD'
    },
    orderStatus: {
        type: String,
        enum: ['Ordered', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Ordered'
    }
}, {
    timestamps: true 
});

module.exports = mongoose.model('Order', orderSchema);
