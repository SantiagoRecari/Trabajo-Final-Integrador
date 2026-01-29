"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const user_model_1 = require("../models/user.model");
class UserService {
    constructor() { }
    async getUserById(id) {
        return await user_model_1.User.findByPk(id);
    }
    async getUserByEmail(email) {
        const user = await user_model_1.User.findOne({ where: { email } });
        console.log(`Debug: getUserByEmail(${email}) found:`, user ? user.toJSON() : "null");
        return user;
    }
    async createUser(userData) {
        return await user_model_1.User.create(userData);
    }
}
exports.UserService = UserService;
//# sourceMappingURL=user.services.js.map