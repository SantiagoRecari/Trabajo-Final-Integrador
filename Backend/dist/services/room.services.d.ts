import { Room } from "../models/room.model";
import { Seat } from "../models/seat.model";
export declare class RoomService {
    getRoomById(id: number): Promise<Room | null>;
    getRoomSeats(roomId: number): Promise<Seat[]>;
    getAllRooms(): Promise<Room[]>;
    createRoom(data: {
        name: string;
        type: string;
        rows: number;
        cols: number;
        seats?: {
            row: number;
            column: number;
            type: string;
        }[];
    }): Promise<Room>;
    updateRoom(id: number, data: Partial<Room> & {
        seats?: {
            row: number;
            column: number;
            type: string;
        }[];
    }): Promise<Room | null>;
    deleteRoom(id: number): Promise<boolean>;
}
//# sourceMappingURL=room.services.d.ts.map