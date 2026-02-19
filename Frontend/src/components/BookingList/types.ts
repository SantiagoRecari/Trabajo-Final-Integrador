export interface Seat {
  idSeat: number;
  row: number;
  column: number;
  roomId: number;
}

export interface ReservationSeat {
  reservationId: number;
  seatId: number;
  seat: Seat;
}

export interface User {
  idUser: number;
  name: string;
  email: string;
  role: boolean;
}

export interface Screening {
  idScreening: number;
  movieId: number;
  roomId: number;
  date: string;
  start: string;
  end: string;
  ticketPrice: number;
}

export interface Reservation {
  idReservation: number;
  userId: number;
  user?: User;
  screeningId: number;
  screening: Screening;
  reservationDate: string;
  status: "Pending" | "Confirmed" | "Cancelled" | "Paid";
  total: number;
  reservationSeats: ReservationSeat[];
}
