const Payment = require('../models/Payment');
const Order = require('../models/Order');

const createPayment = async (req, res, next) => {
  try {
    const { orderId, rollNumber } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'orderId is required'
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    let isOwner = false;
    if (order.customer && order.customer.rollNumber && order.customer.rollNumber === rollNumber) {
      isOwner = true;
    } else if (order.student && req.user && order.student.toString() === req.user.userId) {
      isOwner = true;
    }

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only create payments for your own orders.',
        errorCode: 'FORBIDDEN'
      });
    }

    // Since mock mode, we immediately mark it as mock_paid or created.
    // Let's create the record.
    const payment = await Payment.create({
      order: order._id,
      gateway: 'mock',
      amount: order.totalAmount,
      status: 'paid' // mock mode immediate success
    });

    // Update order payment status
    order.paymentStatus = 'mock_paid';
    order.paymentId = payment._id;
    await order.save();

    res.status(201).json({
      success: true,
      data: payment
    });

  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    // For mock mode, verification is just returning success if payment exists
    const { paymentId, rollNumber } = req.body;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'paymentId is required'
      });
    }

    const payment = await Payment.findById(paymentId).populate('order');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    let isOwner = false;
    const order = payment.order;
    if (order.customer && order.customer.rollNumber && order.customer.rollNumber === rollNumber) {
      isOwner = true;
    } else if (order.student && req.user && order.student.toString() === req.user.userId) {
      isOwner = true;
    }

    if (!isOwner) {
       return res.status(403).json({
        success: false,
        message: 'Access denied.'
       });
    }

    // In a real Razorpay flow, you would verify the signature here
    // and update status. For mock, it's already "paid".
    
    res.status(200).json({
      success: true,
      message: 'Payment verified',
      data: payment
    });

  } catch (error) {
    next(error);
  }
};

const getPayment = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const payment = await Payment.findOne({ order: orderId }).populate('order');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (req.user.role !== 'admin' && payment.order.student.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.'
      });
    }

    // Strip order object just to send payment details
    const paymentData = payment.toObject();
    delete paymentData.order;

    res.status(200).json({
      success: true,
      data: paymentData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPayment,
  verifyPayment,
  getPayment
};
