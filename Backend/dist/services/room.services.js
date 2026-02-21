"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const room_model_1 = require("../models/room.model");
const seat_model_1 = require("../models/seat.model");
const database_1 = require("../config/database");
class RoomService {
    async getRoomById(id) {
        return await room_model_1.Room.findOne({
            where: { idRoom: id, isActive: true },
            include: ["seats"],
        });
    }
    async getRoomSeats(roomId) {
        const room = await room_model_1.Room.findOne({
            where: { idRoom: roomId, isActive: true },
            include: ["seats"],
        });
        if (!room)
            return [];
        return room.seats || [];
    }
    async getAllRooms() {
        return await room_model_1.Room.findAll({
            where: { isActive: true },
            include: ["seats"],
        });
    }
    async createRoom(data) {
        const t = await database_1.sequelize.transaction();
        try {
            const { name, type, rows, cols, seats } = data;
            if (rows < 1 || cols < 1) {
                throw new Error("Rows and columns must be greater than 0");
            }
            // If seats are provided, use them. Otherwise, generate standard seats.
            const seatsToCreate = [];
            let capacity = 0;
            if (seats && seats.length > 0) {
                for (const s of seats) {
                    seatsToCreate.push(s);
                    if (s.type !== "Empty") {
                        capacity++;
                    }
                }
            }
            else {
                for (let r = 1; r <= rows; r++) {
                    for (let c = 1; c <= cols; c++) {
                        seatsToCreate.push({
                            row: r,
                            column: c,
                            type: "Standard",
                        });
                        capacity++;
                    }
                }
            }
            const room = await room_model_1.Room.create({
                name,
                type,
                rows,
                cols,
                capacity,
                isActive: true,
            }, { transaction: t });
            const seatsWithRoomId = seatsToCreate.map((s) => ({
                ...s,
                roomId: room.idRoom,
            }));
            await seat_model_1.Seat.bulkCreate(seatsWithRoomId, { transaction: t });
            await t.commit();
            return (await room_model_1.Room.findByPk(room.idRoom, { include: ["seats"] }));
        }
        catch (error) {
            await t.rollback();
            throw error;
        }
    }
    async updateRoom(id, data) {
        const t = await database_1.sequelize.transaction();
        try {
            const room = await room_model_1.Room.findByPk(id);
            if (!room)
                return null;
            // If dimensions change, we might need to recreate seats or handle it carefully.
            // For now, let's allow updating basic info and seat configuration.
            if (data.seats) {
                // Remove old seats and create new ones
                await seat_model_1.Seat.destroy({ where: { roomId: id }, transaction: t });
                const seatsWithRoomId = data.seats.map((s) => ({
                    ...s,
                    roomId: id,
                }));
                await seat_model_1.Seat.bulkCreate(seatsWithRoomId, { transaction: t });
                // Recalculate capacity
                data.capacity = data.seats.filter(s => s.type !== 'Empty').length;
            }
            await room.update(data, { transaction: t });
            await t.commit();
            return await room_model_1.Room.findByPk(id, { include: ["seats"] });
        }
        catch (error) {
            await t.rollback();
            throw error;
        }
    }
    async deleteRoom(id) {
        const room = await room_model_1.Room.findByPk(id);
        if (!room)
            return false;
        // Soft delete
        await room.update({ isActive: false });
        return true;
    }
}
exports.RoomService = RoomService;
//# sourceMappingURL=room.services.js.map