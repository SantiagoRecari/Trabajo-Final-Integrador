export interface Movie {
  IdMovie: number;
  Name: string;
  Description: string;
  Length: number;
  Genre: string;
  Director: string;
  Poster: string;
}

export interface Screening {
  idScreening: number;
  movieId?: number;
  date: string; // ISO date or date string
  start: string; // ISO or time
  end?: string;
  ticketPrice: number;
}
