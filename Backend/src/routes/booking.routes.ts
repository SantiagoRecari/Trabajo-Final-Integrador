import { Router } from "express";
import { getBookings, createBooking, getAllBookingsAdmin } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/bookings", authenticate, getBookings);
router.get("/bookings/admin", authenticate, getAllBookingsAdmin);
router.post("/bookings", authenticate, createBooking);

export default router;
