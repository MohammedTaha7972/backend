import crypto from "crypto";
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import razorpay from "../config/razorpay.js";

/**
 * (Optional) Endpoint to create an order without booking.
 * We're using bookingController.createBooking which creates both.
 * But keep this handy.
 */
export const createOrder = async (req, res, next) => {
  try {
    const { amount, userId, advisorId, bookingId } = req.body;
    const options = { amount: Math.round(amount * 100), currency: "INR", receipt: `rcpt_${Date.now()}` };
    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      userId, advisorId, bookingId, amount, currency: "INR", status: "created", razorpayOrderId: order.id
    });

    res.json({ success: true, order, paymentId: payment._id });
  } catch (err) {
    next(err);
  }
};

/**
 * Webhook handler. IMPORTANT:
 * Razorpay sends raw JSON and signature header; we must verify using raw body.
 * In server setup we ensure raw body is available for webhook route.
 */
export const webhookHandler = async (req, res, next) => {
  try {
    const webhookSecret = process.env.WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    // In express we must have raw body: req.rawBody (set in app)
    const body = req.rawBody || JSON.stringify(req.body);
    const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(body).digest("hex");

    if (expectedSignature !== signature) {
      return res.status(400).json({ success: false, error: "Invalid signature" });
    }

    const event = req.body.event;

    if (event === "payment.captured") {
      const paymentEntity = req.body.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      // update payment
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId },
        {
          status: "paid",
          razorpayPaymentId: paymentEntity.id,
          razorpaySignature: signature,
        },
        { new: true }
      );

      if (payment && payment.bookingId) {
        await Booking.findByIdAndUpdate(payment.bookingId, { status: "confirmed" });
      }
    } else if (event === "payment.failed") {
      const paymentEntity = req.body.payload.payment.entity;
      await Payment.findOneAndUpdate({ razorpayOrderId: paymentEntity.order_id }, { status: "failed" });
    }

    res.json({ status: "ok" });
  } catch (err) {
    next(err);
  }
};
