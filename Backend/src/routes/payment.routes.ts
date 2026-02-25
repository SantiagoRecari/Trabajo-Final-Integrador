import { Router } from "express";
import {
  createPreference,
  handleMercadopagoWebhook,
  getReservationStatus,
  cancelReservation,
  expirePendingReservations,
} from "../controllers/payment.controller";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

router.post("/payments/create-preference", authenticate, createPreference);
router.post("/payments/webhook", handleMercadopagoWebhook);
router.get("/payments/reservation/:reservationId", authenticate, getReservationStatus);
router.delete("/payments/reservation/:reservationId", authenticate, cancelReservation);
router.post("/payments/expire-pending", authenticate, requireAdmin, expirePendingReservations);

export default router;
