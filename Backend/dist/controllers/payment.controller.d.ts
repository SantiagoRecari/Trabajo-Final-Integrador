import { Request, Response } from "express";
/**
 * Crea una preferencia de Mercado Pago para el pago de tickets
 * Body: { userId, screeningId, seatIds: number[] }
 */
export declare const createPreference: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Webhook para recibir notificaciones de Mercado Pago
 * Actualiza el estado de la reserva cuando se aprueba el pago
 */
export declare const handleWebhook: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Webhook mejorado que maneja payment.updated notifications
 * Mercado Pago envía el external_reference en la notificación
 */
export declare const handleMercadopagoWebhook: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Obtiene el estado actual de una reserva
 * Params: reservationId
 */
export declare const getReservationStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Cancela una reserva (solo si está en estado Pending)
 * Params: reservationId
 */
export declare const cancelReservation: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=payment.controller.d.ts.map