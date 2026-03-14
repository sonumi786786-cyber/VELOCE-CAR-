/* ═══════════════════════════════════════════════
   VELOCE LUXURY CARS — Backend server.js
   Express + Mongoose + MongoDB
   ═══════════════════════════════════════════════ */

'use strict';

const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const dotenv   = require('dotenv');

dotenv.config();

const app = express();

// ─── MIDDLEWARE ───
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());

// ─── MONGODB ───
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/veloceDB';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected!');
    console.log(`📦  Database: ${mongoose.connection.name}`);
  })
  .catch(err => { console.error('❌  MongoDB Error:', err.message); process.exit(1); });

// ─── ORDER SCHEMA ───
const orderSchema = new mongoose.Schema({
  // Auto order ID
  orderId: { type: String, unique: true },

  // User info
  userId:    { type: String, required: true },
  userName:  { type: String },
  userEmail: { type: String },

  // Car details
  carKey:    { type: String, required: true },
  carName:   { type: String, required: true },
  brand:     { type: String },
  color:     { type: String, default: '#cc0000' },
  colorName: { type: String },
  price:     { type: Number, required: true },

  // Customer details
  fullName:        { type: String, required: true, trim: true },
  phone:           { type: String, required: true, trim: true },
  email:           { type: String, required: true, trim: true, lowercase: true },
  address:         { type: String, required: true, trim: true },
  paymentMode:     { type: String, enum: ['full', 'emi', 'lease'], default: 'full' },
  specialRequests: { type: String, default: null },

  // Status
  status: {
    type: String,
    enum: ['confirmed', 'processing', 'delivered', 'cancelled'],
    default: 'confirmed',
  },
}, { timestamps: true, versionKey: false });

// Auto-generate orderId
orderSchema.pre('save', function (next) {
  if (!this.orderId) {
    const ts   = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.orderId = `VEL-${ts}-${rand}`;
  }
  next();
});

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ email: 1 });

const Order = mongoose.model('Order', orderSchema);

// ─── ROUTES ───

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: '🏎️ VELOCE API chal raha hai!', time: new Date().toISOString() });
});

// POST /api/orders — Place new order
app.post('/api/orders', async (req, res) => {
  try {
    const {
      userId, userName, userEmail,
      carKey, carName, brand, color, colorName, price,
      fullName, phone, email, address, paymentMode, specialRequests,
    } = req.body;

    if (!userId || !carKey || !fullName || !phone || !email || !address) {
      return res.status(400).json({ success: false, message: 'Zaroori fields missing hain' });
    }

    const order = new Order({
      userId, userName, userEmail,
      carKey, carName, brand, color, colorName, price,
      fullName, phone, email, address,
      paymentMode: paymentMode || 'full',
      specialRequests: specialRequests || null,
    });

    const saved = await order.save();
    console.log(`🏎️  New Order: ${saved.orderId} — ${saved.carName} (${saved.userEmail})`);

    return res.status(201).json({
      success: true,
      message: 'Order successfully place ho gaya! 🎉',
      data: { _id: saved._id, orderId: saved.orderId, carName: saved.carName, status: saved.status },
    });

  } catch (err) {
    if (err.name === 'ValidationError') {
      const msgs = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: msgs.join(', ') });
    }
    console.error('POST /api/orders error:', err);
    return res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// GET /api/orders/user/:userId — Get all orders for a user
app.get('/api/orders/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId })
                              .sort({ createdAt: -1 })
                              .select('-__v');
    return res.json({ success: true, data: orders, total: orders.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders — Get all orders (admin)
app.get('/api/orders', async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = status ? { status } : {};
    const skip   = (parseInt(page) - 1) * parseInt(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Order.countDocuments(filter),
    ]);

    const stats = await Order.aggregate([
      { $group: { _id: '$brand', count: { $sum: 1 }, revenue: { $sum: '$price' } } },
    ]);

    return res.json({ success: true, total, data: orders, brandStats: stats });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id — Get single order
app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order nahi mila' });
    return res.json({ success: true, data: order });
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid order ID' });
  }
});

// PUT /api/orders/:id/status — Update status
app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['confirmed', 'processing', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order nahi mila' });
    return res.json({ success: true, data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Route nahi mila' }));

// ─── START ───
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('\n══════════════════════════════════════════');
  console.log(`🚀  VELOCE Server: http://localhost:${PORT}`);
  console.log(`📋  All Orders:    http://localhost:${PORT}/api/orders`);
  console.log('══════════════════════════════════════════\n');
});