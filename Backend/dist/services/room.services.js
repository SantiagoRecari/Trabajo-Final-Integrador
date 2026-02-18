"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const room_model_1 = require("../models/room.model");
class RoomService {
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
        return await room_model_1.Room.create(data);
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