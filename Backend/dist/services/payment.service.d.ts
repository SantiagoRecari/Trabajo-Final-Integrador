import { Reservation } from "../models/reservation.model";
export declare class PaymentService {
    /**
     * Crea una preferencia de pago en Mercado Pago y registra la reserva en la BD
     * @param userId - ID del usuario
     * @param screeningId - ID de la función
     * @param seatIds - Array de IDs de asientos
     * @returns El objeto de preferencia de Mercado Pago con idReservation en external_reference
     */
    createPreference(userId: number, screeningId: number, seatIds: number[]): Promise<any>;
    /**
     * Actualiza el estado de una reserva cuando se aprueba el pago
     * @param externalReference - El external_reference de la preferencia (idReservation)
     * @returns La reserva actualizada
     */
    approveReservation(externalReference: string): Promise<Reservation>;
    /**
     * Obtiene el estado de una reserva
     * @param reservationId - ID de la reserva
     * @returns La reserva con sus asientos asociados
     */
    getReservationStatus(reservationId: number): Promise<Reservation | null>;
    /**
     * Cancela una reserva (la marca como Cancelled)
     * @param reservationId - ID de la reserva
     * @returns La reserva actualizada
     */
    cancelReservation(reservationId: number): Promise<Reservation>;
}
declare const _default: PaymentService;
export default _default;
//# sourceMappingURL=payment.service.d.ts.map