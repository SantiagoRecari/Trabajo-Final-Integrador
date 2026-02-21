"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomController = void 0;
const room_services_1 = require("../services/room.services");
class RoomController {
    roomService;
    constructor() {
        this.roomService = new room_services_1.RoomService();
    }
    async getAllRooms(req, res) {
        try {
            const rooms = await this.roomService.getAllRooms();
            return res.status(200).json(rooms);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async getRoomById(req, res) {
        const rawId = req.params?.id;
        if (!rawId)
            return res.status(400).json({ message: "Missing id param" });
        const id = Number(rawId);
        if (Number.isNaN(id))
            return res.status(400).json({ message: "Invalid id param" });
        try {
            const room = await this.roomService.getRoomById(id);
            if (room) {
                return res.status(200).json(room);
            }
            else {
                return res.status(404).json({ message: "Room not found" });
            }
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async getRoomSeats(req, res) {
        const rawId = req.params?.id;
        if (!rawId)
            return res.status(400).json({ message: "Missing id param" });
        const id = Number(rawId);
        if (Number.isNaN(id))
            return res.status(400).json({ message: "Invalid id param" });
        try {
            const seats = await this.roomService.getRoomSeats(id);
            return res.status(200).json(seats);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async createRoom(req, res) {
        try {
            const { name, type, rows, cols, seats } = req.body;
            const room = await this.roomService.createRoom({
                name,
                type,
                rows: Number(rows),
                cols: Number(cols),
                seats,
            });
            return res.status(201).json(room);
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async updateRoom(req, res) {
        const rawId = req.params?.id;
        if (!rawId)
            return res.status(400).json({ message: "Missing id param" });
        const id = Number(rawId);
        if (Number.isNaN(id))
            return res.status(400).json({ message: "Invalid id param" });
        try {
            const { name, type, rows, cols, seats } = req.body;
            const payload = {};
            if (name)
                payload.name = name;
            if (type)
                payload.type = type;
            if (seats)
                payload.seats = seats;
            if (rows)
                payload.rows = Number(rows);
            if (cols)
                payload.cols = Number(cols);
            const result = await this.roomService.updateRoom(id, payload);
            if (result) {
                return res.status(200).json(result);
            }
            else {
                return res.status(404).json({ message: "Room not found" });
            }
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    async deleteRoom(req, res) {
        const rawId = req.params?.id;
        if (!rawId)
            return res.status(400).json({ message: "Missing id param" });
        const id = Number(rawId);
        if (Number.isNaN(id))
            return res.status(400).json({ message: "Invalid id param" });
        try {
            const success = await this.roomService.deleteRoom(id);
            if (success) {
                return res.status(200).json({ message: "Room deleted successfully" });
            }
            else {
                return res.status(404).json({ message: "Room not found" });
            }
        }
        catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
}
exports.RoomController = RoomController;
//# sourceMappingURL=room.controller.js.map