const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please provide the product title name"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Please provide a detailed product description"] 
    },
    price: {
        type: Number,
        required: [true, "Please specify the retail product price"], 
        min: [0, "Product price cannot be less than 0"] 
    },
    image: {
        type: String, 
        required: [true, "Please provide a hosted product image URL link"] 
    },
    category: {
        type: String,
        required: [true, "Please specify an inventory classification category"] 
    },
    stock: {
        type: Number,
        required: [true, "Please provide the available inventory stock volume count"], 
        default: 1
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: true
    }
}, {
    timestamps: true 
});

module.exports = mongoose.model('Product', productSchema);
