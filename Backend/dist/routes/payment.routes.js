"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("../controllers/payment.controller");
const router = (0, express_1.Router)();
/**
 * POST /api/payments/create-preference
 * Crea una preferencia de Mercado Pago
 * Body: { userId, screeningId, seatIds: number[] }
 */
router.post("/payments/create-preference", payment_controller_1.createPreference);
/**
 * POST /api/payments/webhook
 * Webhook para recibir notificaciones de Mercado Pago
 * Mercado Pago enviará notificaciones POST a este endpoint
 */
router.post("/payments/webhook", payment_controller_1.handleMercadopagoWebhook);
/**
 * GET /api/payments/reservation/:reservationId
 * Obtiene el estado de una reserva
 */
router.get("/payments/reservation/:reservationId", payment_controller_1.getReservationStatus);
/**
 * DELETE /api/payments/reservation/:reservationId
 * Cancela una reserva (solo si está en estado Pending)
 */
router.delete("/payments/reservation/:reservationId", payment_controller_1.cancelReservation);
exports.default = router;
//# sourceMappingURL=payment.routes.js.map