import { Model } from "sequelize-typescript";
import { Room } from "./room.model";
export declare class Seat extends Model {
    idSeat: number;
    row: number;
    column: number;
    type: string;
    roomId: number;
    room: Room;
}
//# sourceMappingURL=seat.model.d.ts.map