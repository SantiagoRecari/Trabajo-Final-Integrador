import { Model } from "sequelize-typescript";
import { Reservation } from "./reservation.model";
import { Seat } from "./seat.model";
export declare class ReservationSeat extends Model {
    reservationId: number;
    reservation: Reservation;
    seatId: number;
    seat: Seat;
}
//# sourceMappingURL=reservation-seat.model.d.ts.map