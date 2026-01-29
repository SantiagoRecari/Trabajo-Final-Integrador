import { Model } from "sequelize-typescript";
import { User } from "./user.model";
import { Screening } from "./screening.model";
import { ReservationSeat } from "./reservation-seat.model";
export declare class Reservation extends Model {
    idReservation: number;
    userId: number;
    user: User;
    screeningId: number;
    screening: Screening;
    reservationDate: Date;
    status: string;
    total: number;
    reservationSeats: ReservationSeat[];
}
//# sourceMappingURL=reservation.model.d.ts.map