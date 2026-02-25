"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.expirePendingReservations = exports.cancelReservation = exports.getReservationStatus = exports.handleMercadopagoWebhook = exports.createPreference = void 0;
const payment_service_1 = __importDefault(require("../services/payment.service"));
const createPreference = async (req, res) => {
    try {
        const { userId, screeningId, seatIds } = req.body;
        const authUser = req.user;
        if (!screeningId || !seatIds || !Array.isArray(seatIds)) {
            return res.status(400).json({
                message: "Missing or invalid required fields: screeningId, seatIds",
            });
        }
        if (seatIds.length === 0) {
            return res.status(400).json({
                message: "At least one seat must be selected",
            });
        }
        const resolvedUserId = authUser?.idUser || userId;
        if (!resolvedUserId) {
            return res.status(401).json({
                message: "User not authenticated",
            });
        }
        const preference = await payment_service_1.default.createPreference(Number(resolvedUserId), Number(screeningId), seatIds.map((seatId) => Number(seatId)));
        return res.status(201).json({
            success: true,
            message: "Preference created successfully",
            data: preference,
        });
    }
    catch (error) {
        console.error("Error creating preference:", error);
        const message = error?.message || "Internal server error";
        const isConflict = message.toLowerCase().includes("occupied");
        return res.status(isConflict ? 409 : 500).json({
            success: false,
            message,
        });
    }
};
exports.createPreference = createPreference;
const handleMercadopagoWebhook = async (req, res) => {
    try {
        const { type, data, action } = req.body;
        if (!type || !data) {
            return res.status(400).json({
                success: false,
                message: "Invalid webhook format",
            });
        }
        await payment_service_1.default.processWebhookNotification(type, data, action);
        return res.status(200).json({
            success: true,
            message: "Webhook processed successfully",
        });
    }
    catch (error) {
        console.error("Error handling Mercado Pago webhook:", error);
        return res.status(200).json({
            success: false,
            message: error.message || "Error processing webhook",
        });
    }
};
exports.handleMercadopagoWebhook = handleMercadopagoWebhook;
const getReservationStatus = async (req, res) => {
    try {
        const { reservationId } = req.params;
        if (!reservationId) {
            return res.status(400).json({
                message: "Reservation ID is required",
            });
        }
        const reservation = await payment_service_1.default.getReservationStatus(parseInt(reservationId, 10));
        if (!reservation) {
            return res.status(404).json({
                message: "Reservation not found",
            });
        }
        return res.status(200).json({
            success: true,
            data: reservation,
        });
    }
    catch (error) {
        console.error("Error getting reservation status:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};
exports.getReservationStatus = getReservationStatus;
const cancelReservation = async (req, res) => {
    try {
        const { reservationId } = req.params;
        if (!reservationId) {
            return res.status(400).json({
                message: "Reservation ID is required",
            });
        }
        const reservation = await payment_service_1.default.cancelReservation(parseInt(reservationId, 10));
        return res.status(200).json({
            success: true,
            message: "Reservation cancelled successfully",
            data: reservation,
        });
    }
    catch (error) {
        console.error("Error cancelling reservation:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};
exports.cancelReservation = cancelReservation;
const expirePendingReservations = async (_req, res) => {
    try {
        const expiredCount = await payment_service_1.default.expirePendingReservations();
        return res.status(200).json({
            success: true,
            message: "Expired reservations processed",
            data: { expiredCount },
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error",
        });
    }
};
exports.expirePendingReservations = expirePendingReservations;
//# sourceMappingURL=payment.controller.js.map