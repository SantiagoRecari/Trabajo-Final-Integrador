import { Room } from "../models/room.model";
import { Seat } from "../models/seat.model";
import { sequelize } from "../config/database";

export class RoomService {
  /**
   * Calcula filas y columnas simétricas próximas a la capacidad deseada
   * Por ejemplo: 40 -> 8x5, 60 -> 8x8 (redondeado a 64), 30 -> 6x5
   */
  private calculateSymmetricMatrix(capacity: number): {
    rows: number;
    columns: number;
    actualCapacity: number;
  } {
    if (capacity < 1) capacity = 1;

    // Buscar el par de factores más cercano entre sí
    let bestRows = 1;
    let bestCols = capacity;
    let bestDiff = capacity - 1;

    for (let i = 1; i <= Math.sqrt(capacity); i++) {
      if (capacity % i === 0) {
        const j = capacity / i;
        const diff = Math.abs(i - j);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestRows = i;
          bestCols = j;
        }
      }
    }

    // Asegurarse de que rows >= cols para consistencia
    if (bestRows < bestCols) {
      [bestRows, bestCols] = [bestCols, bestRows];
    }

    return {
      rows: bestRows,
      columns: bestCols,
      actualCapacity: bestRows * bestCols,
    };
  }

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
    const t = await sequelize.transaction();
    try {
      if (!data.capacity || data.capacity < 1) {
        throw new Error("Capacity must be greater than 0");
      }

      // Calcular matriz simétrica
      const { rows, columns, actualCapacity } = this.calculateSymmetricMatrix(
        data.capacity,
      );

      // Crear la sala con la capacidad actual (puede variar ligeramente)
      const room = await Room.create(
        {
          name: data.name,
          type: data.type,
          capacity: actualCapacity,
        },
        { transaction: t },
      );

      // Crear asientos en matriz
      const seatsToCreate = [];
      for (let row = 1; row <= rows; row++) {
        for (let col = 1; col <= columns; col++) {
          seatsToCreate.push({
            roomId: room.idRoom,
            row,
            column: col,
          });
        }
      }

      await Seat.bulkCreate(seatsToCreate, { transaction: t });

      await t.commit();

      // Retornar la sala con sus asientos
      return (await Room.findByPk(room.idRoom, { include: ["seats"] })) as Room;
    } catch (error) {
      await t.rollback();
      throw error;
    }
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
