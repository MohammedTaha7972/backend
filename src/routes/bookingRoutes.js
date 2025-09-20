import express from "express";
import { createBooking, getUserBookings, getAdvisorBookings } from "../controllers/bookingController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { createBookingSchema } from "../validations/bookingValidation.js";

const router = express.Router();

router.post("/create", protect, validate(createBookingSchema), createBooking);
router.get("/me", protect, getUserBookings);
router.get("/advisor/me", protect, restrictTo("advisor"), getAdvisorBookings);

export default router;
