import express from "express";
import { createOrder, webhookHandler } from "../controllers/paymentController.js";
import bodyParser from "body-parser";

const router = express.Router();

// create order (if needed)
router.post("/create-order", createOrder);

// webhook: must use raw body; use bodyParser.raw for this route
router.post("/webhook", bodyParser.raw({ type: "application/json" }), (req, res, next) => {
  // attach raw body for verification and parse JSON
  try {
    req.rawBody = req.body.toString("utf8");
    req.body = JSON.parse(req.rawBody);
  } catch (err) {
    return res.status(400).json({ success: false, error: "Invalid webhook payload" });
  }
  // pass to controller
  import("../controllers/paymentController.js").then(mod => mod.webhookHandler(req, res, next)).catch(next);
});

export default router;
