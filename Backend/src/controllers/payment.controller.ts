import { Request, Response } from "express";
import paymentService from "../services/payment.service";

/**
 * Crea una preferencia de Mercado Pago para el pago de tickets
 * Body: { userId, screeningId, seatIds: number[] }
 */
export const createPreference = async (req: Request, res: Response) => {
  try {
    const { userId, screeningId, seatIds } = req.body;

    // Validar que se proporcionen los datos necesarios
    if (!userId || !screeningId || !seatIds || !Array.isArray(seatIds)) {
      return res.status(400).json({
        message:
          "Missing or invalid required fields: userId, screeningId, seatIds",
      });
    }

    if (seatIds.length === 0) {
      return res.status(400).json({
        message: "At least one seat must be selected",
      });
    }

    // Llamar al servicio para crear la preferencia
    const preference = await paymentService.createPreference(
      userId,
      screeningId,
      seatIds
    );

    return res.status(201).json({
      success: true,
      message: "Preference created successfully",
      data: preference,
    });
  } catch (error: any) {
    console.error("Error creating preference:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

/**
 * Webhook para recibir notificaciones de Mercado Pago
 * Actualiza el estado de la reserva cuando se aprueba el pago
 */
export const handleWebhook = async (req: Request, res: Response) => {
  try {
    const { type, data } = req.body;

    // Mercado Pago envía diferentes tipos de notificaciones
    // Nos interesa "payment" cuando el estado es "approved"
    if (type === "payment") {
      const paymentId = data?.id;

      if (!paymentId) {
        return res.status(400).json({
          message: "Missing payment ID in webhook",
        });
      }

      // Aquí deberías buscar la preferencia usando el payment ID
      // Para este flujo simple, asumimos que el external_reference
      // viene en las notificaciones de Mercado Pago

      // Este es un punto de inicio; necesitarás integrar con la API
      // de Mercado Pago para obtener los detalles del pago
      console.log("Webhook received for payment:", paymentId);
    }

    // Responder inmediatamente a Mercado Pago
    return res.status(200).json({
      success: true,
      message: "Webhook received",
    });
  } catch (error: any) {
    console.error("Error handling webhook:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

/**
 * Webhook mejorado que maneja payment.updated notifications
 * Mercado Pago envía el external_reference en la notificación
 */
export const handleMercadopagoWebhook = async (req: Request, res: Response) => {
  try {
    // Validar que sea una notificación de Mercado Pago
    const { type, data, action } = req.body;

    // Mercado Pago puede enviar notificaciones tipo "payment"
    // También puede ser un webhook de tipo "merchant_order"
    if (!type || !data) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook format",
      });
    }

    // Manejar notificaciones de pago aprobado
    // type puede ser "payment" o "merchant_order"
    if (type === "payment" || type === "merchant_order") {
      const externalReference = data.external_reference;

      if (!externalReference) {
        console.warn("Webhook without external_reference:", req.body);
        return res.status(200).json({
          success: true,
          message: "Webhook received but no external_reference",
        });
      }

      // Si el pago está aprobado (status: "approved")
      // Mercado Pago lo indicará según el status del pago
      const status = data.status || action;

      if (status === "approved" || data.status === "approved") {
        // Actualizar la reserva a "Approved"
        await paymentService.approveReservation(externalReference);
        console.log(
          `Reservation ${externalReference} approved due to successful payment`
        );
      }
    }

    // Siempre responder 200 a Mercado Pago para que no reintente
    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error: any) {
    console.error("Error handling Mercado Pago webhook:", error);
    // Aún así responder 200 para que Mercado Pago no reintente
    return res.status(200).json({
      success: false,
      message: error.message || "Error processing webhook",
    });
  }
};

/**
 * Obtiene el estado actual de una reserva
 * Params: reservationId
 */
export const getReservationStatus = async (req: Request, res: Response) => {
  try {
    const { reservationId } = req.params;

    if (!reservationId) {
      return res.status(400).json({
        message: "Reservation ID is required",
      });
    }

    const reservation = await paymentService.getReservationStatus(
      parseInt(reservationId, 10)
    );

    if (!reservation) {
      return res.status(404).json({
        message: "Reservation not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (error: any) {
    console.error("Error getting reservation status:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

/**
 * Cancela una reserva (solo si está en estado Pending)
 * Params: reservationId
 */
export const cancelReservation = async (req: Request, res: Response) => {
  try {
    const { reservationId } = req.params;

    if (!reservationId) {
      return res.status(400).json({
        message: "Reservation ID is required",
      });
    }

    const reservation = await paymentService.cancelReservation(
      parseInt(reservationId, 10)
    );

    return res.status(200).json({
      success: true,
      message: "Reservation cancelled successfully",
      data: reservation,
    });
  } catch (error: any) {
    console.error("Error cancelling reservation:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
