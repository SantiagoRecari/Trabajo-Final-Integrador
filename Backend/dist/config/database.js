"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = exports.sequelize = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const dotenv_1 = __importDefault(require("dotenv"));
const user_model_1 = require("../models/user.model");
const movie_model_1 = require("../models/movie.model");
const room_model_1 = require("../models/room.model");
const seat_model_1 = require("../models/seat.model");
const screening_model_1 = require("../models/screening.model");
const reservation_model_1 = require("../models/reservation.model");
const reservation_seat_model_1 = require("../models/reservation-seat.model");
dotenv_1.default.config();
exports.sequelize = new sequelize_typescript_1.Sequelize({
    dialect: "mysql",
    host: process.env.DB_HOST || "localhost",
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "test",
    port: Number(process.env.DB_PORT) || 3306,
    models: [user_model_1.User, movie_model_1.Movie, room_model_1.Room, seat_model_1.Seat, screening_model_1.Screening, reservation_model_1.Reservation, reservation_seat_model_1.ReservationSeat],
    logging: false,
});
const connectDB = async () => {
    try {
        await exports.sequelize.authenticate();
        console.log("Database connection established successfully.");
        await exports.sequelize.sync({ alter: true });
        console.log("Database synchronized.");
    }
    catch (error) {
        console.error("Unable to connect to the database:", error);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
//# sourceMappingURL=database.js.map