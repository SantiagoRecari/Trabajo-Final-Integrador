import { Model } from "sequelize-typescript";
import { Movie } from "./movie.model";
import { Room } from "./room.model";
export declare class Screening extends Model {
    idScreening: number;
    movieId: number;
    movie: Movie;
    roomId: number;
    room: Room;
    date: Date;
    start: Date;
    end: Date;
    ticketPrice: number;
}
//# sourceMappingURL=screening.model.d.ts.map