"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const user_model_1 = require("../models/user.model");
const reservation_model_1 = require("../models/reservation.model");
const reservation_seat_model_1 = require("../models/reservation-seat.model");
const screening_model_1 = require("../models/screening.model");
const seat_model_1 = require("../models/seat.model");
const database_1 = require("../config/database");
const mercadopago_1 = require("mercadopago");
// Inicializar el cliente de Mercado Pago
const client = new mercadopago_1.MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "",
});
class PaymentService {
    /**
     * Crea una preferencia de pago en Mercado Pago y registra la reserva en la BD
     * @param userId - ID del usuario
     * @param screeningId - ID de la función
     * @param seatIds - Array de IDs de asientos
     * @returns El objeto de preferencia de Mercado Pago con idReservation en external_reference
     */
    async createPreference(userId, screeningId, seatIds) {
        const transaction = await database_1.sequelize.transaction();
        try {
            // 1. Validar usuario existe
            const user = await user_model_1.User.findByPk(userId);
            if (!user) {
                throw new Error("User not found");
            }
            // 2. Obtener el Screening con el ticketPrice
            const screening = await screening_model_1.Screening.findByPk(screeningId);
            if (!screening) {
                throw new Error("Screening not found");
            }
            // 3. Validar que todos los asientos existan
            const seats = await seat_model_1.Seat.findAll({
                where: {
                    idSeat: seatIds,
                },
            });
            if (seats.length !== seatIds.length) {
                throw new Error("One or more seats not found");
            }
            // 4. Calcular el total (cantidad de asientos x ticketPrice)
            const ticketPrice = screening.ticketPrice;
            const total = ticketPrice * seatIds.length;
            // 5. Crear la reserva en status 'Pending'
            const reservation = await reservation_model_1.Reservation.create({
                userId,
                screeningId,
                status: "Pending",
                total,
                reservationDate: new Date(),
            }, { transaction });
            // 6. Crear los registros en ReservationSeat
            const reservationSeats = seatIds.map((seatId) => ({
                reservationId: reservation.idReservation,
                seatId,
            }));
            await reservation_seat_model_1.ReservationSeat.bulkCreate(reservationSeats, { transaction });
            // 7. Crear la preferencia en Mercado Pago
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
                },
            };
            const mpPreference = await preference.create(preferenceData);
            // Confirmar la transacción
            await transaction.commit();
            // Retornar la preferencia con el ID de reserva
            return {
                idReservation: reservation.idReservation,
                preferenceId: mpPreference.id,
                initPoint: mpPreference.init_point,
                sandboxInitPoint: mpPreference.sandbox_init_point,
            };
        }
        catch (error) {
            // Revertir transacción en caso de error
            await transaction.rollback();
            throw error;
        }
    }
    /**
     * Actualiza el estado de una reserva cuando se aprueba el pago
     * @param externalReference - El external_reference de la preferencia (idReservation)
     * @returns La reserva actualizada
     */
    async approveReservation(externalReference) {
        const reservationId = parseInt(externalReference, 10);
        const reservation = await reservation_model_1.Reservation.findByPk(reservationId);
        if (!reservation) {
            throw new Error(`Reservation with ID ${reservationId} not found`);
        }
        reservation.status = "Approved";
        await reservation.save();
        return reservation;
    }
    /**
     * Obtiene el estado de una reserva
     * @param reservationId - ID de la reserva
     * @returns La reserva con sus asientos asociados
     */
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
    /**
     * Cancela una reserva (la marca como Cancelled)
     * @param reservationId - ID de la reserva
     * @returns La reserva actualizada
     */
    async cancelReservation(reservationId) {
        const reservation = await reservation_model_1.Reservation.findByPk(reservationId);
        if (!reservation) {
            throw new Error(`Reservation with ID ${reservationId} not found`);
        }
        if (reservation.status === "Approved") {
            throw new Error("Cannot cancel an approved reservation");
        }
        reservation.status = "Cancelled";
        await reservation.save();
        return reservation;
    }
}
exports.PaymentService = PaymentService;
exports.default = new PaymentService();
//# sourceMappingURL=payment.service.js.map