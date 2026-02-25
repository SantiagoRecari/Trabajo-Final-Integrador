import { Request, Response } from "express";
import paymentService from "../services/payment.service";

export const createPreference = async (req: Request, res: Response) => {
  try {
    const { userId, screeningId, seatIds } = req.body;
    const authUser = (req as any).user;

    if (!screeningId || !seatIds || !Array.isArray(seatIds)) {
      return res.status(400).json({
        message:
          "Missing or invalid required fields: screeningId, seatIds",
      });
    }

    if (seatIds.length === 0) {
      return res.status(400).json({
        message: "At least one seat must be selected",
      });
    }

    const resolvedUserId = authUser?.idUser || userId;

    if (!resolvedUserId) {
      return res.status(401).json({
        message: "User not authenticated",
      });
    }

    const preference = await paymentService.createPreference(
      Number(resolvedUserId),
      Number(screeningId),
      seatIds.map((seatId: any) => Number(seatId))
    );

    return res.status(201).json({
      success: true,
      message: "Preference created successfully",
      data: preference,
    });
  } catch (error: any) {
    console.error("Error creating preference:", error);
    const message = error?.message || "Internal server error";
    const isConflict = message.toLowerCase().includes("occupied");
    return res.status(isConflict ? 409 : 500).json({
      success: false,
      message,
    });
  }
};

export const handleMercadopagoWebhook = async (req: Request, res: Response) => {
  try {
    const { type, data, action } = req.body;

    if (!type || !data) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook format",
      });
    }

    await paymentService.processWebhookNotification(type, data, action);

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error: any) {
    console.error("Error handling Mercado Pago webhook:", error);
    return res.status(200).json({
      success: false,
      message: error.message || "Error processing webhook",
    });
  }
};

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

export const expirePendingReservations = async (_req: Request, res: Response) => {
  try {
    const expiredCount = await paymentService.expirePendingReservations();
    return res.status(200).json({
      success: true,
      message: "Expired reservations processed",
      data: { expiredCount },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
