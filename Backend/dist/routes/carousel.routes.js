"use strict";
// src/routes/carousel.routes.ts
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const carouselController = __importStar(require("../controllers/carousel.controller"));
const multer_1 = require("../config/multer");
const auth_middleware_1 = require("../middleware/auth.middleware"); // Usar el requireAdmin existente
const validation_middleware_1 = require("../middleware/validation.middleware");
const router = (0, express_1.Router)();
// --- Rutas Públicas ---
router.get('/public', carouselController.getPublicItems);
// --- Rutas de Administración (Protegidas) ---
const adminRouter = (0, express_1.Router)();
adminRouter.post('/', [auth_middleware_1.requireAdmin, multer_1.upload, validation_middleware_1.validateCarouselItem], carouselController.createItem);
adminRouter.put('/:id', [auth_middleware_1.requireAdmin, multer_1.upload, validation_middleware_1.validateCarouselItem], carouselController.updateItem);
adminRouter.delete('/:id', [auth_middleware_1.requireAdmin], carouselController.deleteItem);
// Combinamos las rutas públicas y de admin bajo prefijos
const mainRouter = (0, express_1.Router)();
mainRouter.use('/carousel', router);
mainRouter.use('/admin/carousel', adminRouter);
exports.default = mainRouter;
//# sourceMappingURL=carousel.routes.js.map