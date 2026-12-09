const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');

router.post('/new', async (req, res) => {
    try {
        const { userId, items, totalAmount, shippingAddress, paymentMode } = req.body;

        if (!userId || !items || items.length === 0) {
            return res.status(400).json({ success: false, message: "Missing essential order payload." });
        }

        const incomingMode = String(paymentMode).trim().toUpperCase();

        let initialStatus = 'Cancelled'; 
        let finalPaymentMode = 'UPI';

        if (incomingMode === 'COD' || incomingMode === 'CASH ON DELIVERY') {
            initialStatus = 'Ordered';
            finalPaymentMode = 'COD';
        }

        const newOrderPayload = {
            user: userId,
            items: items.map(item => ({
                product: item.product,
                name: item.name,
                price: Number(item.price),
                qty: Number(item.qty || 1),
                image: item.image || "",
                seller: item.seller
            })),
            shippingAddress: {
                name: shippingAddress.name || "Customer Name",
                phone: shippingAddress.phone || "0000000000",
                city: shippingAddress.city || "City Name",
                street: shippingAddress.street || "Full Delivery Address"
            },
            totalAmount: Number(totalAmount),
            paymentMode: finalPaymentMode, 
            orderStatus: initialStatus
        };

        const savedOrder = new Order(newOrderPayload); 

        if (finalPaymentMode === 'UPI') {
            savedOrder.set('adminReviewed', false, { strict: false });
        }

        await savedOrder.save();

        if (initialStatus === 'Ordered') {
            for (const item of items) {
                if (item.product) {
                    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -Number(item.qty || 1) } });
                }
            }
        }

        return res.status(201).json({
            success: true,
            message: initialStatus === 'Cancelled' 
                ? "Online transaction parked on hold for manual Admin validation checks."
                : "COD order processed successfully!",
            order: savedOrder
        });

    } catch (error) {
        console.error("🔴 Backend Order Registration Crash Log:", error);
        return res.status(500).json({ success: false, message: "Database insertion failure.", error: error.message });
    }
});

router.put('/admin/approve/:id', async (req, res) => {
    try {
        const orderId = req.params.id;
        const targetOrder = await Order.findById(orderId);
        
        if (!targetOrder) return res.status(404).json({ message: "Requested order document trace not found." });
        
        if (targetOrder.orderStatus === 'Ordered') {
            return res.status(400).json({ message: "This transaction register is already cleared and active." });
        }

        targetOrder.orderStatus = 'Ordered';
        targetOrder.set('adminReviewed', true, { strict: false });
        await targetOrder.save();

        for (const item of targetOrder.items) {
            if (item.product) {
                await Product.findByIdAndUpdate(item.product, { $inc: { stock: -Number(item.qty || 1) } });
            }
        }

        return res.status(200).json({ success: true, message: "Order payment verified successfully! Stock inventory shifted." });
    } catch (error) {
        return res.status(500).json({ message: "Admin routing routines critical execution crash.", error: error.message });
    }
});

router.put('/admin/reject/:id', async (req, res) => {
    try {
        const orderId = req.params.id;
        
        const updatedOrder = await Order.findByIdAndUpdate(
            orderId, 
            { orderStatus: 'Cancelled', adminReviewed: true }, 
            { new: true, strict: false }
        );

        if (!updatedOrder) return res.status(404).json({ message: "Order records not found." });

        return res.status(200).json({ success: true, message: "Order request permanently declined.", order: updatedOrder });
    } catch (error) {
        return res.status(500).json({ message: "Decline workflow module failed.", error: error.message });
    }
});

router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        if (!userId || userId === 'undefined') {
            return res.status(400).json({ success: false, message: "Identification token reference error." });
        }

        const myOrders = await Order.find({ user: userId })
            .populate({ path: 'items.product', select: 'name price image' })
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, count: myOrders.length, orders: myOrders });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server registry tracking failure.", error: error.message });
    }
});

router.get('/all', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate({ path: 'user', select: 'name email' })
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, count: orders.length, orders: orders });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Master analytics retrieval failure.", error: error.message });
    }
});

router.get('/seller/analytics/:sellerId', async (req, res) => {
    try {
        const { sellerId } = req.params;

        if (!sellerId || sellerId === 'undefined') {
            return res.status(400).json({ success: false, message: "Valid identification trace required." });
        }

        const orders = await Order.find({ "items.seller": sellerId, orderStatus: 'Ordered' });

        let totalEarnings = 0;
        let unitsSold = 0;

        orders.forEach(order => {
            order.items.forEach(item => {
            
                if (String(item.seller) === String(sellerId)) {
                    totalEarnings += Number(item.price) * Number(item.qty || 1);
                    unitsSold += Number(item.qty || 1);
                }
            });
        });

        return res.status(200).json({
            success: true,
            totalEarnings: totalEarnings,
            unitsSold: unitsSold,
            totalOrders: orders.length
        });
    } catch (error) {
        console.error("🔴 Analytics compiler failure loop caught:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
