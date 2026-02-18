import { Room } from "../models/room.model";
import { Seat } from "../models/seat.model";

export class RoomService {
  async getRoomById(id: number): Promise<Room | null> {
    return await Room.findByPk(id, { include: ["seats"] });
  }

  async getRoomSeats(roomId: number): Promise<Seat[]> {
    const room = await Room.findByPk(roomId, { include: ["seats"] });
    if (!room) return [];
    return room.seats || [];
  }

  async getAllRooms(): Promise<Room[]> {
    return await Room.findAll({ include: ["seats"] });
  }

  async createRoom(data: Partial<Room>): Promise<Room> {
    return await Room.create(data);
  }

  async updateRoom(id: number, data: Partial<Room>): Promise<Room | null> {
    const room = await Room.findByPk(id);
    if (!room) return null;
    return await room.update(data);
  }

  async deleteRoom(id: number): Promise<boolean> {
    const count = await Room.destroy({ where: { idRoom: id } });
    return count > 0;
  }
}
