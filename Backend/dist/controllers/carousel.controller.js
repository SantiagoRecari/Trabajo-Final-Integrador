"use strict";
// src/controllers/carousel.controller.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteItem = exports.updateItem = exports.createItem = exports.getPublicItems = exports.db = void 0;
const uuid_1 = require("uuid");
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
// --- SIMULACIÓN DE BASE DE DATOS ---
// En una aplicación real, esto sería reemplazado por un modelo de base de datos (Prisma, TypeORM, etc.)
exports.db = [
    {
        id: "1",
        title: "DUNE: PARTE DOS",
        subtitle: "El viaje mítico continúa.",
        desktopImageUrl: "http://localhost:3000/uploads/carousel/desktop-dune.jpg",
        link: "/movies/dune-2",
        order: 1,
        isActive: true,
    },
];
// --- FIN DE SIMULACIÓN ---
const getBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;
const getPublicItems = (req, res) => {
    const activeItems = exports.db
        .filter((item) => item.isActive)
        .sort((a, b) => a.order - b.order);
    res.status(200).json(activeItems);
};
exports.getPublicItems = getPublicItems;
const createItem = (req, res) => {
    const { title, subtitle, link, order, isActive } = req.body;
    const files = req.files;
    const desktopFiles = files?.desktopImage;
    const mobileFiles = files?.mobileImage;
    if (!desktopFiles || desktopFiles.length === 0) {
        return res.status(400).json({
            message: "La imagen de escritorio (desktopImage) es requerida.",
        });
    }
    const desktopImageUrl = `${getBaseUrl(req)}/uploads/carousel/${desktopFiles[0].filename}`;
    const mobileImageUrl = mobileFiles && mobileFiles.length > 0
        ? `${getBaseUrl(req)}/uploads/carousel/${mobileFiles[0].filename}`
        : undefined;
    const newItem = {
        id: (0, uuid_1.v4)(),
        title,
        subtitle,
        link,
        order: parseInt(order, 10),
        isActive: isActive === "true",
        desktopImageUrl,
    };
    if (mobileImageUrl) {
        newItem.mobileImageUrl = mobileImageUrl;
    }
    exports.db.push(newItem);
    res.status(201).json(newItem);
};
exports.createItem = createItem;
const updateItem = async (req, res) => {
    const { id } = req.params;
    const { title, subtitle, link, order, isActive } = req.body;
    const files = req.files;
    const itemIndex = exports.db.findIndex((item) => item.id === id);
    if (itemIndex === -1) {
        return res.status(404).json({ message: "Item no encontrado." });
    }
    const currentItem = exports.db[itemIndex];
    const desktopFiles = files?.desktopImage;
    const mobileFiles = files?.mobileImage;
    // Si se sube una nueva imagen, elimina la anterior
    try {
        if (desktopFiles && desktopFiles.length > 0) {
            const oldFilename = path_1.default.basename(currentItem.desktopImageUrl);
            await promises_1.default.unlink(path_1.default.join("uploads/carousel", oldFilename));
            currentItem.desktopImageUrl = `${getBaseUrl(req)}/uploads/carousel/${desktopFiles[0].filename}`;
        }
        if (mobileFiles && mobileFiles.length > 0) {
            if (currentItem.mobileImageUrl) {
                const oldFilename = path_1.default.basename(currentItem.mobileImageUrl);
                await promises_1.default.unlink(path_1.default.join("uploads/carousel", oldFilename));
            }
            currentItem.mobileImageUrl = `${getBaseUrl(req)}/uploads/carousel/${mobileFiles[0].filename}`;
        }
    }
    catch (error) {
        console.error(`Error al eliminar imagen antigua para el item ${id}:`, error);
        // No bloqueamos la actualización si la imagen antigua no se encuentra
    }
    // Actualizar propiedades
    if (title !== undefined)
        currentItem.title = title;
    if (subtitle !== undefined)
        currentItem.subtitle = subtitle;
    if (link !== undefined)
        currentItem.link = link;
    if (order !== undefined)
        currentItem.order = parseInt(order, 10);
    if (isActive !== undefined)
        currentItem.isActive = isActive === "true";
    exports.db[itemIndex] = currentItem;
    res.status(200).json(currentItem);
};
exports.updateItem = updateItem;
const deleteItem = async (req, res) => {
    const { id } = req.params;
    const itemIndex = exports.db.findIndex((item) => item.id === id);
    if (itemIndex === -1) {
        return res.status(404).json({ message: "Item no encontrado." });
    }
    const deletedSplice = exports.db.splice(itemIndex, 1);
    const deletedItem = deletedSplice[0];
    // Eliminar imágenes asociadas del sistema de archivos
    try {
        await promises_1.default.unlink(path_1.default.join("uploads/carousel", path_1.default.basename(deletedItem.desktopImageUrl)));
        if (deletedItem.mobileImageUrl) {
            await promises_1.default.unlink(path_1.default.join("uploads/carousel", path_1.default.basename(deletedItem.mobileImageUrl)));
        }
    }
    catch (error) {
        console.error(`Error al eliminar archivos de imagen para el item ${id}:`, error);
        // No devolvemos un error al cliente si los archivos no existían, pero sí lo registramos.
    }
    res.status(204).send(); // 204 No Content
};
exports.deleteItem = deleteItem;
//# sourceMappingURL=carousel.controller.js.map