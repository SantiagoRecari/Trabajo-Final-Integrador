"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const sequelize_1 = require("sequelize");
const user_model_1 = require("../models/user.model");
const reservation_model_1 = require("../models/reservation.model");
const reservation_seat_model_1 = require("../models/reservation-seat.model");
const screening_model_1 = require("../models/screening.model");
const seat_model_1 = require("../models/seat.model");
const database_1 = require("../config/database");
const mercadopago_1 = require("mercadopago");
const PENDING_MINUTES = Number(process.env.PAYMENT_PENDING_MINUTES || 15);
const client = new mercadopago_1.MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "",
});
class PaymentService {
    async createPreference(userId, screeningId, seatIds) {
        const transaction = await database_1.sequelize.transaction();
        try {
            const user = await user_model_1.User.findByPk(userId, { transaction });
            if (!user)
                throw new Error("User not found");
            const screening = await screening_model_1.Screening.findByPk(screeningId, { transaction });
            if (!screening)
                throw new Error("Screening not found");
            const seats = await seat_model_1.Seat.findAll({
                where: {
                    idSeat: seatIds,
                    roomId: screening.roomId,
                },
                transaction,
            });
            if (seats.length !== seatIds.length) {
                throw new Error("One or more seats not found for this screening room");
            }
            const occupied = await reservation_seat_model_1.ReservationSeat.findAll({
                where: { seatId: seatIds },
                include: [
                    {
                        model: reservation_model_1.Reservation,
                        where: {
                            screeningId,
                            status: {
                                [sequelize_1.Op.or]: ["Pending", "Approved", "Confirmed", "Paid"],
                            },
                        },
                    },
                ],
                transaction,
            });
            if (occupied.length > 0) {
                throw new Error("Some seats are already occupied");
            }
            const ticketPrice = screening.ticketPrice;
            const total = ticketPrice * seatIds.length;
            const expiresAt = new Date(Date.now() + PENDING_MINUTES * 60 * 1000);
            const reservation = await reservation_model_1.Reservation.create({
                userId,
                screeningId,
                status: "Pending",
                total,
                reservationDate: new Date(),
                paymentStatus: "pending",
                expiresAt,
            }, { transaction });
            const reservationSeats = seatIds.map((seatId) => ({
                reservationId: reservation.idReservation,
                seatId,
            }));
            await reservation_seat_model_1.ReservationSeat.bulkCreate(reservationSeats, { transaction });
            const preference = new mercadopago_1.Preference(client);
            const preferenceData = {
                body: {
                    items: [
                        {
                            id: `screening_${screeningId}`,
                            title: `Ticket - Función ${screeningId}`,
                            quantity: seatIds.length,
                            unit_price: ticketPrice,
                            currency_id: "ARS",
                        },
                    ],
                    external_reference: reservation.idReservation.toString(),
                    payer: {
                        name: user.name,
                        email: user.email,
                    },
                    back_urls: {
                        success: process.env.MERCADOPAGO_SUCCESS_URL ||
                            "http://localhost:5173/payment/success",
                        failure: process.env.MERCADOPAGO_FAILURE_URL ||
                            "http://localhost:5173/payment/failure",
                        pending: process.env.MERCADOPAGO_PENDING_URL ||
                            "http://localhost:5173/payment/pending",
                    },
                    auto_return: "approved",
                    notification_url: process.env.MERCADOPAGO_WEBHOOK_URL,
                },
            };
            const mpPreference = await preference.create(preferenceData);
            reservation.preferenceId = mpPreference.id || null;
            await reservation.save({ transaction });
            await transaction.commit();
            return {
                idReservation: reservation.idReservation,
                preferenceId: mpPreference.id,
                initPoint: mpPreference.init_point,
                sandboxInitPoint: mpPreference.sandbox_init_point,
                expiresAt: reservation.expiresAt,
            };
        }
        catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
    async processWebhookNotification(type, data, action) {
        if (type === "payment") {
            const paymentId = data?.id;
            if (!paymentId)
                return;
            await this.syncReservationFromPayment(String(paymentId));
            return;
        }
        if (type === "merchant_order") {
            const merchantOrderId = data?.id;
            if (!merchantOrderId)
                return;
            const merchantOrder = new mercadopago_1.MerchantOrder(client);
            const order = await merchantOrder.get({
                merchantOrderId: String(merchantOrderId),
            });
            const payments = order?.payments || [];
            const approvedPayment = payments.find((p) => p.status === "approved");
            const latestPayment = approvedPayment || payments[payments.length - 1];
            if (latestPayment?.id) {
                await this.syncReservationFromPayment(String(latestPayment.id));
            }
            return;
        }
        if (action === "payment.updated" && data?.id) {
            await this.syncReservationFromPayment(String(data.id));
        }
    }
    async syncReservationFromPayment(paymentId) {
        const payment = new mercadopago_1.Payment(client);
        const mpPayment = await payment.get({ id: paymentId });
        const externalReference = mpPayment?.external_reference;
        if (!externalReference) {
            throw new Error("Payment without external_reference");
        }
        const reservationId = parseInt(externalReference, 10);
        const reservation = await reservation_model_1.Reservation.findByPk(reservationId);
        if (!reservation) {
            throw new Error(`Reservation with ID ${reservationId} not found`);
        }
        reservation.paymentId = String(mpPayment.id || paymentId);
        reservation.paymentStatus = mpPayment.status || null;
        reservation.paymentStatusDetail = mpPayment.status_detail || null;
        const amount = Number(mpPayment.transaction_amount || 0);
        const currency = mpPayment.currency_id;
        if (currency && currency !== "ARS") {
            throw new Error(`Invalid payment currency: ${currency}`);
        }
        if (reservation.total !== amount) {
            throw new Error(`Payment amount mismatch. Reservation=${reservation.total} Payment=${amount}`);
        }
        if (mpPayment.status === "approved") {
            if (reservation.status !== "Approved") {
                reservation.status = "Approved";
            }
            reservation.paidAt = new Date();
        }
        else if (mpPayment.status === "rejected" ||
            mpPayment.status === "cancelled" ||
            mpPayment.status === "refunded" ||
            mpPayment.status === "charged_back") {
            if (reservation.status === "Pending") {
                reservation.status = "Cancelled";
            }
        }
        await reservation.save();
        return reservation;
    }
    async expirePendingReservations() {
        const now = new Date();
        const [count] = await reservation_model_1.Reservation.update({
            status: "Cancelled",
            paymentStatus: "expired",
        }, {
            where: {
                status: "Pending",
                expiresAt: {
                    [sequelize_1.Op.lte]: now,
                },
            },
        });
        return count;
    }
    async getReservationStatus(reservationId) {
        return await reservation_model_1.Reservation.findByPk(reservationId, {
            include: [
                {
                    model: user_model_1.User,
                },
                {
                    model: screening_model_1.Screening,
                },
                {
                    model: reservation_seat_model_1.ReservationSeat,
                    include: [seat_model_1.Seat],
                },
            ],
        });
    }
    async cancelReservation(reservationId) {
        const reservation = await reservation_model_1.Reservation.findByPk(reservationId);
        if (!reservation) {
            throw new Error(`Reservation with ID ${reservationId} not found`);
        }
        if (reservation.status === "Approved") {
            throw new Error("Cannot cancel an approved reservation");
        }
        reservation.status = "Cancelled";
        reservation.paymentStatus = reservation.paymentStatus || "cancelled";
        await reservation.save();
        return reservation;
    }
}
exports.PaymentService = PaymentService;
exports.default = new PaymentService();
//# sourceMappingURL=payment.service.js.map