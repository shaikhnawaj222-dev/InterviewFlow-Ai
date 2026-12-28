const crypto = require('crypto');
const Razorpay = require('razorpay');
const Payment = require('../models/Payment');
const User = require('../models/User');

const PLANS = {
  starter: { amount: 100, credits: 150 },
  pro: { amount: 500, credits: 650 }
};

function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

// POST /api/payments/create-order
async function createOrder(req, res) {
  try {
    const { planKey } = req.body;
    const plan = PLANS[planKey];
    if (!plan) return res.status(400).json({ message: 'Invalid plan selected' });

    const rzp = getRazorpayInstance();
    if (!rzp) {
      console.warn('Razorpay keys not configured in server/.env');
      return res.status(503).json({ message: 'Payment service is currently unavailable. Please try again later.' });
    }

    const order = await rzp.orders.create({
      amount: plan.amount * 100, // paise
      currency: 'INR',
      receipt: `interviewflow_${Date.now()}`
    });

    await Payment.create({
      user: req.user._id,
      planKey,
      amount: plan.amount,
      credits: plan.credits,
      razorpayOrderId: order.id,
      status: 'created'
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      credits: plan.credits
    });
  } catch (err) {
    return res.status(500).json({ message: 'Order creation failed', error: err.message });
  }
}

// POST /api/payments/verify
async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification fields' });
    }
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      console.warn('Razorpay keys not configured in server/.env');
      return res.status(503).json({ message: 'Payment verification is currently unavailable.' });
    }
    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed' }
      );
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, user: req.user._id, status: { $ne: 'paid' } },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'paid'
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found or already processed' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { credits: payment.credits } },
      { new: true }
    );

    return res.json({ message: 'Payment verified and credits added', credits: user.credits });
  } catch (err) {
    return res.status(500).json({ message: 'Payment verification failed', error: err.message });
  }
}

module.exports = { createOrder, verifyPayment };
