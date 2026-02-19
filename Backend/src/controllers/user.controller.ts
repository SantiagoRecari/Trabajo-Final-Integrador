import { UserService } from "../services/user.services";
import { Request, Response } from "express";

export class UserController {
  private userService: UserService;
  constructor() {
    this.userService = new UserService();
  }

  async getUsers(req: Request, res: Response): Promise<Response> {
    try {
      const users = await this.userService.getAllUsers();
      return res.status(200).json(users);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Error fetching users" });
    }
  }

  async createUser(req: Request, res: Response): Promise<Response> {
    try {
      const { name, email, password, role = false } = req.body;
      if (!password) {
        return res.status(400).json({ message: "Password is required" });
      }
      const createdUser = await this.userService.createUser({ name, email, password, role });
      return res.status(201).json(createdUser); // Return created user
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ message: error.message });
    }
  }

  async updateUser(req: Request, res: Response): Promise<Response> {
    const idUser = Number(req.params.id);
    if (isNaN(idUser)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    try {
      const { name, email, password, role } = req.body;
      const updatedUser = await this.userService.updateUser(idUser, { name, email, password, role });
      if (updatedUser) {
        return res.status(200).json(updatedUser);
      } else {
        return res.status(404).json({ message: "User not found" });
      }
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ message: error.message });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<Response> {
    const idUser = Number(req.params.id);
    if (isNaN(idUser)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    try {
      const success = await this.userService.deleteUser(idUser);
      if (success) {
        return res.status(200).json({ message: "User deleted successfully" });
      } else {
        return res.status(404).json({ message: "User not found" });
      }
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ message: error.message });
    }
  }
}
