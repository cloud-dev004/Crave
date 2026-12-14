const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  customer: {
    name: { type: String },
    rollNumber: { type: String }
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ["placed", "accepted", "preparing", "ready", "completed", "cancelled"],
    default: "placed",
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "mock_paid", "paid", "failed"],
    default: "pending",
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    default: null,
  }
}, {
  timestamps: true,
});

orderSchema.index({ student: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'customer.rollNumber': 1, status: 1 });

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
