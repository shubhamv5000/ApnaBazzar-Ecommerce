const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

app.get('/', (req, res) => {
    res.send("Apnabazaar Backend Server is Live and Ready!");
});

console.log("Attempting to connect to MongoDB...");

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("Apnabazaar MongoDB Connected Successfully! 📁");
})
.catch((err) => {
    console.error("❌ MongoDB Connection Error Details:");
    console.error(err.message);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} 🚀`);
});
