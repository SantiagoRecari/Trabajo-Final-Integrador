import { Room } from "../models/room.model";
import { Seat } from "../models/seat.model";
export declare class RoomService {
    /**
     * Calcula filas y columnas simétricas próximas a la capacidad deseada
     * Por ejemplo: 40 -> 8x5, 60 -> 8x8 (redondeado a 64), 30 -> 6x5
     */
    private calculateSymmetricMatrix;
    getRoomById(id: number): Promise<Room | null>;
    getRoomSeats(roomId: number): Promise<Seat[]>;
    getAllRooms(): Promise<Room[]>;
    createRoom(data: Partial<Room>): Promise<Room>;
    updateRoom(id: number, data: Partial<Room>): Promise<Room | null>;
    deleteRoom(id: number): Promise<boolean>;
}
//# sourceMappingURL=room.services.d.ts.map