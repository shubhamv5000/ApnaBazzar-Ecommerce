const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/all', async (req, res) => {
    try {
        
        const allProducts = await Product.find({}).sort({ createdAt: -1 });
        
        return res.status(200).json({
            success: true,
            count: allProducts.length,
            products: allProducts
        });
    } catch (error) {
        console.error("🔴 Home Page Master Products Pull Failure:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Failed to map global stock parameters into catalog.", 
            error: error.message 
        });
    }
});

router.post('/new', async (req, res) => {
    try {
        const { name, price, stock, category, description, image, seller } = req.body;

        if (!name || !price || !seller) {
            return res.status(400).json({ success: false, message: "Missing vital product fields descriptors." });
        }

        const freshProduct = new Product({
            name,
            price: Number(price),
            stock: Number(stock || 0),
            category: category || "General",
            description: description || "",
            image: image || "",
            seller
        });

        await freshProduct.save();
        return res.status(201).json({ success: true, message: "Item successfully indexed globally!", product: freshProduct });
    } catch (error) {
        console.error("🔴 Product Insertion Rejection Log:", error);
        return res.status(500).json({ success: false, message: "Database creation routine crash.", error: error.message });
    }
});

router.get('/seller/:sellerId', async (req, res) => {
    try {
        const { sellerId } = req.params;

        if (!sellerId || sellerId === 'undefined' || sellerId === 'null') {
            return res.status(400).json({ 
                success: false, 
                message: "Valid identification trace criteria required." 
            });
        }

        const sellerProducts = await Product.find({ seller: sellerId }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: sellerProducts.length,
            products: sellerProducts
        });
    } catch (error) {
        console.error("🔴 Backend Vendor Products Pull Failure:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Failed to extract seller specific entries from matrix storage logs.", 
            error: error.message 
        });
    }
});

module.exports = router;
