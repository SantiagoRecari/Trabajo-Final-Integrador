import { User } from "../models/user.model";
export declare class UserService {
    constructor();
    getUserById(id: number): Promise<User | null>;
    getUserByEmail(email: string): Promise<User | null>;
    createUser(userData: Partial<User>): Promise<User>;
}
//# sourceMappingURL=user.services.d.ts.map