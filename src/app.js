import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import advisorRoutes from "./routes/advisorRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// general JSON parser for normal routes
app.use(express.json({
  // keep default behavior for general routes
}));

app.use(cors());
app.use(morgan("dev"));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/advisors", advisorRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payment", paymentRoutes);

// health
app.get("/api/health", (req, res) => res.json({ ok: true }));

// error handler (last)
app.use(errorHandler);

export default app;
