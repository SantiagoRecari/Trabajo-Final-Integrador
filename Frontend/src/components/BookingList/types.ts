export interface Seat {
  id: number;
  row: number;
  column: number;
}

export interface Screening {
  idScreening: number;
  date: string;
  start: string;
  end: string;
  ticketPrice: number;
}

export interface Reservation {
  id: number;
  screening: Screening;
  seats: Seat[];
  customerName?: string;
  createdAt?: string;
}
