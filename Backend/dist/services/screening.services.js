"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScreeningService = void 0;
/*getScreeningById
getScreenings
createScreening
updateScreening
deleteScreening */
const screening_model_1 = require("../models/screening.model");
const reservation_model_1 = require("../models/reservation.model");
const reservation_seat_model_1 = require("../models/reservation-seat.model");
const seat_model_1 = require("../models/seat.model");
const sequelize_1 = require("sequelize");
class ScreeningService {
    async getScreeningById(id) {
        return await screening_model_1.Screening.findByPk(id, { include: ["movie", "room"] });
    }
    async getScreenings(movieId) {
        const whereClause = {};
        if (movieId) {
            whereClause.movieId = movieId;
        }
        console.log("Service getScreenings - whereClause:", whereClause);
        const result = await screening_model_1.Screening.findAll({
            where: whereClause,
            include: ["movie", "room"],
        });
        console.log("Service getScreenings - result count:", result.length);
        return result;
    }
    async createScreening(data) {
        return await screening_model_1.Screening.create(data);
    }
    async updateScreening(id, data) {
        const screening = await screening_model_1.Screening.findByPk(id);
        if (!screening)
            return null;
        return await screening.update(data);
    }
    async deleteScreening(id) {
        const count = await screening_model_1.Screening.destroy({ where: { idScreening: id } });
        return count > 0;
    }
    async getOccupiedSeats(screeningId) {
        const reservations = await reservation_model_1.Reservation.findAll({
            where: {
                screeningId,
                status: { [sequelize_1.Op.ne]: "Canceled" },
            },
            include: [
                {
                    model: reservation_seat_model_1.ReservationSeat,
                    include: [seat_model_1.Seat],
                },
            ],
        });
        const occupied = [];
        reservations.forEach((r) => {
            r.reservationSeats?.forEach((rs) => {
                if (rs.seat) {
                    occupied.push({
                        row: rs.seat.row,
                        column: rs.seat.column,
                    });
                }
            });
        });
        return occupied;
    }
}
exports.ScreeningService = ScreeningService;
//# sourceMappingURL=screening.services.js.map