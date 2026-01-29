import { Reservation } from "../models/reservation.model";
export declare class BookingService {
    listReservations(): Promise<Reservation[]>;
    getReservationById(id: number): Promise<Reservation | null>;
    createReservation(screeningId: number, userId: number, seats: {
        row: number;
        column: number;
    }[]): Promise<Reservation>;
    cancelReservation(id: number): Promise<void>;
}
declare const _default: BookingService;
export default _default;
//# sourceMappingURL=booking.services.d.ts.map