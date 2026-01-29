"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_services_1 = require("../services/user.services");
class UserController {
    userService;
    constructor() {
        this.userService = new user_services_1.UserService();
    }
    async createUser(req, res) {
        try {
            const { name, email, password, role = false } = req.body;
            await this.userService.createUser({ name, email, password, role });
            return res.status(201).json({ message: "User created successfully" });
        }
        catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Error creating user" });
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=user.controller.js.map