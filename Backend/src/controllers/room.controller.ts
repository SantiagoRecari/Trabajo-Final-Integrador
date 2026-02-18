import { Request, Response } from "express";
import { RoomService } from "../services/room.services";

export class RoomController {
  private roomService: RoomService;
  constructor() {
    this.roomService = new RoomService();
  }

  async getAllRooms(req: Request, res: Response): Promise<Response> {
    try {
      const rooms = await this.roomService.getAllRooms();
      return res.status(200).json(rooms);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async getRoomById(req: Request, res: Response): Promise<Response> {
    const rawId = req.params?.id;
    if (!rawId) return res.status(400).json({ message: "Missing id param" });
    const id = Number(rawId);
    if (Number.isNaN(id))
      return res.status(400).json({ message: "Invalid id param" });

    try {
      const room = await this.roomService.getRoomById(id);
      if (room) {
        return res.status(200).json(room);
      } else {
        return res.status(404).json({ message: "Room not found" });
      }
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async getRoomSeats(req: Request, res: Response): Promise<Response> {
    const rawId = req.params?.id;
    if (!rawId) return res.status(400).json({ message: "Missing id param" });
    const id = Number(rawId);
    if (Number.isNaN(id))
      return res.status(400).json({ message: "Invalid id param" });

    try {
      const seats = await this.roomService.getRoomSeats(id);
      return res.status(200).json(seats);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async createRoom(req: Request, res: Response): Promise<Response> {
    try {
      const { name, capacity, type } = req.body;
      const room = await this.roomService.createRoom({
        name,
        capacity,
        type,
      });
      return res.status(201).json(room);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async updateRoom(req: Request, res: Response): Promise<Response> {
    const rawId = req.params?.id;
    if (!rawId) return res.status(400).json({ message: "Missing id param" });
    const id = Number(rawId);
    if (Number.isNaN(id))
      return res.status(400).json({ message: "Invalid id param" });

    try {
      const { name, capacity, type } = req.body;
      const result = await this.roomService.updateRoom(id, {
        name,
        capacity,
        type,
      });
      if (result) {
        return res.status(200).json(result);
      } else {
        return res.status(404).json({ message: "Room not found" });
      }
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  async deleteRoom(req: Request, res: Response): Promise<Response> {
    const rawId = req.params?.id;
    if (!rawId) return res.status(400).json({ message: "Missing id param" });
    const id = Number(rawId);
    if (Number.isNaN(id))
      return res.status(400).json({ message: "Invalid id param" });

    try {
      const success = await this.roomService.deleteRoom(id);
      if (success) {
        return res.status(200).json({ message: "Room deleted successfully" });
      } else {
        return res.status(404).json({ message: "Room not found" });
      }
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }
}
