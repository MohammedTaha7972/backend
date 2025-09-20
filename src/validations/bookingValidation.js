import { z } from "zod";

export const createBookingSchema = z.object({
  advisorId: z.string().min(1),
  startTime: z.string().min(1), // ISO date string
  duration: z.number().min(1).max(240).optional(), // minutes
  amount: z.number().min(1), // amount in INR
});
