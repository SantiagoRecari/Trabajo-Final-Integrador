import { Op } from "sequelize";
import { User } from "../models/user.model";
import { Reservation } from "../models/reservation.model";
import { ReservationSeat } from "../models/reservation-seat.model";
import { Screening } from "../models/screening.model";
import { Seat } from "../models/seat.model";
import { sequelize } from "../config/database";
import {
  MercadoPagoConfig,
  Preference,
  Payment,
  MerchantOrder,
} from "mercadopago";

const PENDING_MINUTES = Number(process.env.PAYMENT_PENDING_MINUTES || 15);

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "",
});

export class PaymentService {
  async createPreference(
    userId: number,
    screeningId: number,
    seatIds: number[]
  ): Promise<any> {
    const transaction = await sequelize.transaction();

    try {
      const user = await User.findByPk(userId, { transaction });
      if (!user) throw new Error("User not found");

      const screening = await Screening.findByPk(screeningId, { transaction });
      if (!screening) throw new Error("Screening not found");

      const seats = await Seat.findAll({
        where: {
          idSeat: seatIds,
          roomId: screening.roomId,
        },
        transaction,
      });

      if (seats.length !== seatIds.length) {
        throw new Error("One or more seats not found for this screening room");
      }

      const occupied = await ReservationSeat.findAll({
        where: { seatId: seatIds },
        include: [
          {
            model: Reservation,
            where: {
              screeningId,
              status: {
                [Op.or]: ["Pending", "Approved", "Confirmed", "Paid"],
              },
            },
          },
        ],
        transaction,
      });

      if (occupied.length > 0) {
        throw new Error("Some seats are already occupied");
      }

      const ticketPrice = screening.ticketPrice as number;
      const total = ticketPrice * seatIds.length;

      const expiresAt = new Date(Date.now() + PENDING_MINUTES * 60 * 1000);

      const reservation = await Reservation.create(
        {
          userId,
          screeningId,
          status: "Pending",
          total,
          reservationDate: new Date(),
          paymentStatus: "pending",
          expiresAt,
        },
        { transaction }
      );

      const reservationSeats = seatIds.map((seatId) => ({
        reservationId: reservation.idReservation,
        seatId,
      }));

      await ReservationSeat.bulkCreate(reservationSeats, { transaction });

      const preference = new Preference(client);

      const preferenceData: any = {
        body: {
          items: [
            {
              id: `screening_${screeningId}`,
              title: `Ticket - Función ${screeningId}`,
              quantity: seatIds.length,
              unit_price: ticketPrice,
              currency_id: "ARS",
            },
          ],
          external_reference: reservation.idReservation.toString(),
          payer: {
            name: user.name,
            email: user.email,
          },
          back_urls: {
            success:
              process.env.MERCADOPAGO_SUCCESS_URL ||
              "http://localhost:5173/payment/success",
            failure:
              process.env.MERCADOPAGO_FAILURE_URL ||
              "http://localhost:5173/payment/failure",
            pending:
              process.env.MERCADOPAGO_PENDING_URL ||
              "http://localhost:5173/payment/pending",
          },
          auto_return: "approved",
          notification_url: process.env.MERCADOPAGO_WEBHOOK_URL,
        },
      };

      const mpPreference = await preference.create(preferenceData);

      reservation.preferenceId = mpPreference.id || null;
      await reservation.save({ transaction });

      await transaction.commit();

      return {
        idReservation: reservation.idReservation,
        preferenceId: mpPreference.id,
        initPoint: mpPreference.init_point,
        sandboxInitPoint: mpPreference.sandbox_init_point,
        expiresAt: reservation.expiresAt,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async processWebhookNotification(
    type: string,
    data: any,
    action?: string
  ): Promise<void> {
    if (type === "payment") {
      const paymentId = data?.id;
      if (!paymentId) return;
      await this.syncReservationFromPayment(String(paymentId));
      return;
    }

    if (type === "merchant_order") {
      const merchantOrderId = data?.id;
      if (!merchantOrderId) return;

      const merchantOrder = new MerchantOrder(client);
      const order: any = await merchantOrder.get({
        merchantOrderId: String(merchantOrderId),
      });

      const payments = order?.payments || [];
      const approvedPayment = payments.find((p: any) => p.status === "approved");
      const latestPayment = approvedPayment || payments[payments.length - 1];

      if (latestPayment?.id) {
        await this.syncReservationFromPayment(String(latestPayment.id));
      }
      return;
    }

    if (action === "payment.updated" && data?.id) {
      await this.syncReservationFromPayment(String(data.id));
    }
  }

  async syncReservationFromPayment(paymentId: string): Promise<Reservation | null> {
    const payment = new Payment(client);
    const mpPayment: any = await payment.get({ id: paymentId });

    const externalReference = mpPayment?.external_reference;
    if (!externalReference) {
      throw new Error("Payment without external_reference");
    }

    const reservationId = parseInt(externalReference, 10);
    const reservation = await Reservation.findByPk(reservationId);

    if (!reservation) {
      throw new Error(`Reservation with ID ${reservationId} not found`);
    }

    reservation.paymentId = String(mpPayment.id || paymentId);
    reservation.paymentStatus = mpPayment.status || null;
    reservation.paymentStatusDetail = mpPayment.status_detail || null;

    const amount = Number(mpPayment.transaction_amount || 0);
    const currency = mpPayment.currency_id;

    if (currency && currency !== "ARS") {
      throw new Error(`Invalid payment currency: ${currency}`);
    }

    if (reservation.total !== amount) {
      throw new Error(
        `Payment amount mismatch. Reservation=${reservation.total} Payment=${amount}`
      );
    }

    if (mpPayment.status === "approved") {
      if (reservation.status !== "Approved") {
        reservation.status = "Approved";
      }
      reservation.paidAt = new Date();
    } else if (
      mpPayment.status === "rejected" ||
      mpPayment.status === "cancelled" ||
      mpPayment.status === "refunded" ||
      mpPayment.status === "charged_back"
    ) {
      if (reservation.status === "Pending") {
        reservation.status = "Cancelled";
      }
    }

    await reservation.save();
    return reservation;
  }

  async expirePendingReservations(): Promise<number> {
    const now = new Date();
    const [count] = await Reservation.update(
      {
        status: "Cancelled",
        paymentStatus: "expired",
      },
      {
        where: {
          status: "Pending",
          expiresAt: {
            [Op.lte]: now,
          },
        },
      }
    );

    return count;
  }

  async getReservationStatus(
    reservationId: number
  ): Promise<Reservation | null> {
    return await Reservation.findByPk(reservationId, {
      include: [
        {
          model: User,
        },
        {
          model: Screening,
        },
        {
          model: ReservationSeat,
          include: [Seat],
        },
      ],
    });
  }

  async cancelReservation(reservationId: number): Promise<Reservation> {
    const reservation = await Reservation.findByPk(reservationId);

    if (!reservation) {
      throw new Error(`Reservation with ID ${reservationId} not found`);
    }

    if (reservation.status === "Approved") {
      throw new Error("Cannot cancel an approved reservation");
    }

    reservation.status = "Cancelled";
    reservation.paymentStatus = reservation.paymentStatus || "cancelled";
    await reservation.save();

    return reservation;
  }
}

export default new PaymentService();
