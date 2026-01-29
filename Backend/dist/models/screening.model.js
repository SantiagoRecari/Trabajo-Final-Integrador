"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Screening = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const movie_model_1 = require("./movie.model");
const room_model_1 = require("./room.model");
let Screening = class Screening extends sequelize_typescript_1.Model {
};
exports.Screening = Screening;
__decorate([
    (0, sequelize_typescript_1.Column)({
        type: sequelize_typescript_1.DataType.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    }),
    __metadata("design:type", Number)
], Screening.prototype, "idScreening", void 0);
__decorate([
    (0, sequelize_typescript_1.ForeignKey)(() => movie_model_1.Movie),
    sequelize_typescript_1.Column,
    __metadata("design:type", Number)
], Screening.prototype, "movieId", void 0);
__decorate([
    (0, sequelize_typescript_1.BelongsTo)(() => movie_model_1.Movie),
    __metadata("design:type", movie_model_1.Movie)
], Screening.prototype, "movie", void 0);
__decorate([
    (0, sequelize_typescript_1.ForeignKey)(() => room_model_1.Room),
    sequelize_typescript_1.Column,
    __metadata("design:type", Number)
], Screening.prototype, "roomId", void 0);
__decorate([
    (0, sequelize_typescript_1.BelongsTo)(() => room_model_1.Room),
    __metadata("design:type", room_model_1.Room)
], Screening.prototype, "room", void 0);
__decorate([
    (0, sequelize_typescript_1.Column)({
        type: sequelize_typescript_1.DataType.DATEONLY,
        allowNull: false,
    }),
    __metadata("design:type", Date)
], Screening.prototype, "date", void 0);
__decorate([
    (0, sequelize_typescript_1.Column)({
        type: sequelize_typescript_1.DataType.DATE,
        allowNull: false,
    }),
    __metadata("design:type", Date)
], Screening.prototype, "start", void 0);
__decorate([
    (0, sequelize_typescript_1.Column)({
        type: sequelize_typescript_1.DataType.DATE,
        allowNull: false,
    }),
    __metadata("design:type", Date)
], Screening.prototype, "end", void 0);
__decorate([
    (0, sequelize_typescript_1.Column)({
        type: sequelize_typescript_1.DataType.FLOAT,
        allowNull: false,
    }),
    __metadata("design:type", Number)
], Screening.prototype, "ticketPrice", void 0);
exports.Screening = Screening = __decorate([
    (0, sequelize_typescript_1.Table)({
        tableName: "screenings",
        timestamps: true,
    })
], Screening);
//# sourceMappingURL=screening.model.js.map