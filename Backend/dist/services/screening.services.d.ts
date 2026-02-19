import { Screening } from "../models/screening.model";
export declare class ScreeningHasReservationsError extends Error {
    constructor(message: string);
}
export declare class ScreeningService {
    getScreeningById(id: number): Promise<Screening | null>;
    getScreenings(movieId?: number): Promise<Screening[]>;
    createScreening(data: Partial<Screening>): Promise<Screening>;
    updateScreening(id: number, data: Partial<Screening>): Promise<Screening | null>;
    deleteScreening(id: number): Promise<boolean>;
    getOccupiedSeats(screeningId: number): Promise<{
        row: number;
        column: number;
    }[]>;
}
//# sourceMappingURL=screening.services.d.ts.map