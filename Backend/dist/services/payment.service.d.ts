import { Reservation } from "../models/reservation.model";
export declare class PaymentService {
    createPreference(userId: number, screeningId: number, seatIds: number[]): Promise<any>;
    processWebhookNotification(type: string, data: any, action?: string): Promise<void>;
    syncReservationFromPayment(paymentId: string): Promise<Reservation | null>;
    expirePendingReservations(): Promise<number>;
    getReservationStatus(reservationId: number): Promise<Reservation | null>;
    cancelReservation(reservationId: number): Promise<Reservation>;
}
declare const _default: PaymentService;
export default _default;
//# sourceMappingURL=payment.service.d.ts.map