import { Request, Response } from "express";
export declare class RoomController {
    private roomService;
    constructor();
    getAllRooms(req: Request, res: Response): Promise<Response>;
    getRoomById(req: Request, res: Response): Promise<Response>;
    getRoomSeats(req: Request, res: Response): Promise<Response>;
    createRoom(req: Request, res: Response): Promise<Response>;
    updateRoom(req: Request, res: Response): Promise<Response>;
    deleteRoom(req: Request, res: Response): Promise<Response>;
}
//# sourceMappingURL=room.controller.d.ts.map