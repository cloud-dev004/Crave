const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  gateway: {
    type: String,
    enum: ["mock", "razorpay"],
    default: "mock",
  },
  gatewayOrderId: {
    type: String,
  },
  gatewayPaymentId: {
    type: String,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ["created", "paid", "failed"],
    default: "created",
  }
}, {
  timestamps: true,
});

paymentSchema.index({ order: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
