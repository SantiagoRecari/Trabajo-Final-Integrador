/*getScreeningById
getScreenings
createScreening
updateScreening
deleteScreening */
import { Screening } from "../models/screening.model";
import { Reservation } from "../models/reservation.model";
import { ReservationSeat } from "../models/reservation-seat.model";
import { Seat } from "../models/seat.model";
import { Op } from "sequelize";

export class ScreeningHasReservationsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScreeningHasReservationsError";
  }
}

export class ScreeningService {
  async getScreeningById(id: number): Promise<Screening | null> {
    return await Screening.findByPk(id, { include: ["movie", "room"] });
  }

  async getScreenings(movieId?: number): Promise<Screening[]> {
    const whereClause: { movieId?: number } = {};
    if (movieId) {
      whereClause.movieId = movieId;
    }
    const result = await Screening.findAll({
      where: whereClause,
      include: ["movie", "room"],
    });
    return result;
  }

  async createScreening(data: Partial<Screening>): Promise<Screening> {
    return await Screening.create(data);
  }

  async updateScreening(
    id: number,
    data: Partial<Screening>,
  ): Promise<Screening | null> {
    const screening = await Screening.findByPk(id);
    if (!screening) return null;
    return await screening.update(data);
  }

  async deleteScreening(id: number): Promise<boolean> {
    // Check for existing active reservations
    const activeReservationsCount = await Reservation.count({
      where: {
        screeningId: id,
        status: {
          [Op.notIn]: ["Canceled"], // Assuming "Canceled" status means it's not an obstacle
        },
      },
    });

    if (activeReservationsCount > 0) {
      throw new ScreeningHasReservationsError(
        "Cannot delete screening: it has active reservations.",
      );
    }

    const count = await Screening.destroy({ where: { idScreening: id } });
    return count > 0;
  }

  async getOccupiedSeats(
    screeningId: number,
  ): Promise<{ row: number; column: number }[]> {
    const reservations = await Reservation.findAll({
      where: {
        screeningId,
        status: { [Op.ne]: "Canceled" },
      },
      include: [
        {
          model: ReservationSeat,
          include: [Seat],
        },
      ],
    });

    const occupied: { row: number; column: number }[] = [];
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
