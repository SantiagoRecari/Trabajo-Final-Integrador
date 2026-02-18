"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const room_controller_1 = require("../controllers/room.controller");
const router = (0, express_1.Router)();
const roomController = new room_controller_1.RoomController();
router.get("/rooms", roomController.getAllRooms.bind(roomController));
router.get("/rooms/:id", roomController.getRoomById.bind(roomController));
router.get("/rooms/:id/seats", roomController.getRoomSeats.bind(roomController));
router.post("/rooms", roomController.createRoom.bind(roomController));
router.put("/rooms/:id", roomController.updateRoom.bind(roomController));
router.delete("/rooms/:id", roomController.deleteRoom.bind(roomController));
exports.default = router;
//# sourceMappingURL=room.routes.js.map