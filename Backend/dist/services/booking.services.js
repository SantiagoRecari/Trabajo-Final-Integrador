"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingService = void 0;
const reservation_model_1 = require("../models/reservation.model");
const reservation_seat_model_1 = require("../models/reservation-seat.model");
const screening_model_1 = require("../models/screening.model");
const seat_model_1 = require("../models/seat.model");
const database_1 = require("../config/database");
const sequelize_1 = require("sequelize");
class BookingService {
    async listAllReservations() {
        return await reservation_model_1.Reservation.findAll({
            include: [
                "user", // Include the User model
                "screening",
                {
                    model: reservation_seat_model_1.ReservationSeat,
                    include: ["seat"],
                },
            ],
        });
    }
    async listReservationsByUser(userId) {
        return await reservation_model_1.Reservation.findAll({
            where: { userId },
            include: [
                "screening",
                {
                    model: reservation_seat_model_1.ReservationSeat,
                    include: ["seat"],
                },
            ],
        });
    }
    async getReservationById(id) {
        return await reservation_model_1.Reservation.findByPk(id, {
            include: ["screening", "reservationSeats"],
        });
    }
    async createReservation(screeningId, userId, seats) {
        const t = await database_1.sequelize.transaction();
        try {
            const screening = await screening_model_1.Screening.findByPk(screeningId, {
                transaction: t,
            });
            if (!screening)
                throw new Error("Screening not found");
            // Find seats based on row/column and roomId
            const seatInstances = [];
            for (const s of seats) {
                const seat = await seat_model_1.Seat.findOne({
                    where: { roomId: screening.roomId, row: s.row, column: s.column },
                    transaction: t,
                });
                if (!seat)
                    throw new Error(`Seat at row ${s.row} col ${s.column} not found`);
                seatInstances.push(seat);
            }
            // Check if any of these seats are already reserved for this screening
            const occupied = await reservation_seat_model_1.ReservationSeat.findAll({
                where: { seatId: seatInstances.map((s) => s.idSeat) },
                include: [
                    {
                        model: reservation_model_1.Reservation,
                        where: {
                            screeningId: screeningId,
                            status: { [sequelize_1.Op.or]: ["Pending", "Confirmed", "Paid"] },
                        },
                    },
                ],
                transaction: t,
            });
            if (occupied.length > 0)
                throw new Error("Some seats are already occupied");
            const total = seatInstances.length * screening.ticketPrice;
            const reservation = await reservation_model_1.Reservation.create({
                screeningId,
                userId,
                reservationDate: new Date(),
                status: "Confirmed",
                total,
            }, { transaction: t });
            const reservationSeatsData = seatInstances.map((s) => ({
                reservationId: reservation.idReservation,
                seatId: s.idSeat,
            }));
            await reservation_seat_model_1.ReservationSeat.bulkCreate(reservationSeatsData, {
                transaction: t,
            });
            await t.commit();
            // Reload to include relations if needed, or return plain
            return reservation;
        }
        catch (error) {
            await t.rollback();
            throw error;
        }
    }
    async cancelReservation(id) {
        const reservation = await reservation_model_1.Reservation.findByPk(id);
        if (!reservation)
            throw new Error("Reservation not found");
        reservation.status = "Canceled";
        await reservation.save();
    }
}
exports.BookingService = BookingService;
exports.default = new BookingService();
//# sourceMappingURL=booking.services.js.map