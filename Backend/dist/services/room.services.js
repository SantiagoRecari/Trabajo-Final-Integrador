"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const room_model_1 = require("../models/room.model");
const seat_model_1 = require("../models/seat.model");
const database_1 = require("../config/database");
class RoomService {
    /**
     * Calcula filas y columnas simétricas próximas a la capacidad deseada
     * Por ejemplo: 40 -> 8x5, 60 -> 8x8 (redondeado a 64), 30 -> 6x5
     */
    calculateSymmetricMatrix(capacity) {
        if (capacity < 1)
            capacity = 1;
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
    async getRoomById(id) {
        return await room_model_1.Room.findByPk(id, { include: ["seats"] });
    }
    async getRoomSeats(roomId) {
        const room = await room_model_1.Room.findByPk(roomId, { include: ["seats"] });
        if (!room)
            return [];
        return room.seats || [];
    }
    async getAllRooms() {
        return await room_model_1.Room.findAll({ include: ["seats"] });
    }
    async createRoom(data) {
        const t = await database_1.sequelize.transaction();
        try {
            if (!data.capacity || data.capacity < 1) {
                throw new Error("Capacity must be greater than 0");
            }
            // Calcular matriz simétrica
            const { rows, columns, actualCapacity } = this.calculateSymmetricMatrix(data.capacity);
            // Crear la sala con la capacidad actual (puede variar ligeramente)
            const room = await room_model_1.Room.create({
                name: data.name,
                type: data.type,
                capacity: actualCapacity,
            }, { transaction: t });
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
            await seat_model_1.Seat.bulkCreate(seatsToCreate, { transaction: t });
            await t.commit();
            // Retornar la sala con sus asientos
            return (await room_model_1.Room.findByPk(room.idRoom, { include: ["seats"] }));
        }
        catch (error) {
            await t.rollback();
            throw error;
        }
    }
    async updateRoom(id, data) {
        const room = await room_model_1.Room.findByPk(id);
        if (!room)
            return null;
        return await room.update(data);
    }
    async deleteRoom(id) {
        const count = await room_model_1.Room.destroy({ where: { idRoom: id } });
        return count > 0;
    }
}
exports.RoomService = RoomService;
//# sourceMappingURL=room.services.js.map