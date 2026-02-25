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
    preferenceId: string | null;
    paymentId: string | null;
    paymentStatus: string | null;
    paymentStatusDetail: string | null;
    paidAt: Date | null;
    expiresAt: Date | null;
    reservationSeats: ReservationSeat[];
}
//# sourceMappingURL=reservation.model.d.ts.map