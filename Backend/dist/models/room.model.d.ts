import { Model } from "sequelize-typescript";
import { Seat } from "./seat.model";
export declare class Room extends Model {
    idRoom: number;
    name: string;
    capacity: number;
    type: string;
    rows: number;
    cols: number;
    isActive: boolean;
    seats: Seat[];
}
//# sourceMappingURL=room.model.d.ts.map