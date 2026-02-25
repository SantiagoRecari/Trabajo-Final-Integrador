"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("../controllers/payment.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.post("/payments/create-preference", auth_middleware_1.authenticate, payment_controller_1.createPreference);
router.post("/payments/webhook", payment_controller_1.handleMercadopagoWebhook);
router.get("/payments/reservation/:reservationId", auth_middleware_1.authenticate, payment_controller_1.getReservationStatus);
router.delete("/payments/reservation/:reservationId", auth_middleware_1.authenticate, payment_controller_1.cancelReservation);
router.post("/payments/expire-pending", auth_middleware_1.authenticate, auth_middleware_1.requireAdmin, payment_controller_1.expirePendingReservations);
exports.default = router;
//# sourceMappingURL=payment.routes.js.map