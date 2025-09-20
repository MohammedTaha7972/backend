import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import razorpay from "../config/razorpay.js";
import User from "../models/User.js";

export const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { advisorId, startTime, duration = 60, amount } = req.body;

    // basic checks: advisor exists
    const advisor = await User.findById(advisorId);
    if (!advisor || advisor.role !== "advisor") return res.status(400).json({ success: false, error: "Invalid advisor" });

    // create booking (pending)
    const booking = await Booking.create({
      userId,
      advisorId,
      startTime: new Date(startTime),
      duration,
      status: "pending",
    });

    // create razorpay order
    const options = {
      amount: Math.round(amount * 100), // paisa
      currency: "INR",
      receipt: `booking_${booking._id}`,
    };

    const order = await razorpay.orders.create(options);

    // create payment record
    const payment = await Payment.create({
      userId,
      advisorId,
      bookingId: booking._id,
      amount,
      currency: "INR",
      status: "created",
      razorpayOrderId: order.id,
    });

    booking.paymentId = payment._id;
    await booking.save();

    res.status(201).json({ success: true, order, bookingId: booking._id, paymentId: payment._id });
  } catch (err) {
    next(err);
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const bookings = await Booking.find({ userId }).populate("advisorId", "name email expertise ratePerHour").populate("paymentId");
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};

export const getAdvisorBookings = async (req, res, next) => {
  try {
    const advisorId = req.user.id;
    const bookings = await Booking.find({ advisorId }).populate("userId", "name email").populate("paymentId");
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
};
