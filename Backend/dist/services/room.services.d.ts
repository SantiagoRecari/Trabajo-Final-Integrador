import { Room } from "../models/room.model";
import { Seat } from "../models/seat.model";
export declare class RoomService {
    getRoomById(id: number): Promise<Room | null>;
    getRoomSeats(roomId: number): Promise<Seat[]>;
    getAllRooms(): Promise<Room[]>;
    createRoom(data: Partial<Room>): Promise<Room>;
    updateRoom(id: number, data: Partial<Room>): Promise<Room | null>;
    deleteRoom(id: number): Promise<boolean>;
}
//# sourceMappingURL=room.services.d.ts.map