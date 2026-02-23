// src/controllers/carousel.controller.ts

import { Request, Response } from "express";
import { CarouselItem } from "../models/carousel.model";
import { v4 as uuidv4 } from "uuid";
import fs from "fs/promises";
import path from "path";

// --- SIMULACIÓN DE BASE DE DATOS ---
// En una aplicación real, esto sería reemplazado por un modelo de base de datos (Prisma, TypeORM, etc.)
export let db: CarouselItem[] = [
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

const getBaseUrl = (req: Request) => `${req.protocol}://${req.get("host")}`;

export const getPublicItems = (req: Request, res: Response) => {
  const activeItems = db
    .filter((item) => item.isActive)
    .sort((a, b) => a.order - b.order);
  res.status(200).json(activeItems);
};

export const createItem = (req: Request, res: Response) => {
  const { title, subtitle, link, order, isActive } = req.body;
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;

  const desktopFiles = files?.desktopImage;
  const mobileFiles = files?.mobileImage;

  if (!desktopFiles || desktopFiles.length === 0) {
    return res.status(400).json({
      message: "La imagen de escritorio (desktopImage) es requerida.",
    });
  }

  const desktopImageUrl = `${getBaseUrl(req)}/uploads/carousel/${desktopFiles[0]!.filename}`;
  const mobileImageUrl =
    mobileFiles && mobileFiles.length > 0
      ? `${getBaseUrl(req)}/uploads/carousel/${mobileFiles[0]!.filename}`
      : undefined;

  const newItem: CarouselItem = {
    id: uuidv4(),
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

  db.push(newItem);
  res.status(201).json(newItem);
};

export const updateItem = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, subtitle, link, order, isActive } = req.body;
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;

  const itemIndex = db.findIndex((item) => item.id === id);
  if (itemIndex === -1) {
    return res.status(404).json({ message: "Item no encontrado." });
  }

  const currentItem = db[itemIndex]!;

  const desktopFiles = files?.desktopImage;
  const mobileFiles = files?.mobileImage;

  // Si se sube una nueva imagen, elimina la anterior
  try {
    if (desktopFiles && desktopFiles.length > 0) {
      const oldFilename = path.basename(currentItem.desktopImageUrl);
      await fs.unlink(path.join("uploads/carousel", oldFilename));
      currentItem.desktopImageUrl = `${getBaseUrl(req)}/uploads/carousel/${desktopFiles[0]!.filename}`;
    }

    if (mobileFiles && mobileFiles.length > 0) {
      if (currentItem.mobileImageUrl) {
        const oldFilename = path.basename(currentItem.mobileImageUrl);
        await fs.unlink(path.join("uploads/carousel", oldFilename));
      }
      currentItem.mobileImageUrl = `${getBaseUrl(req)}/uploads/carousel/${mobileFiles[0]!.filename}`;
    }
  } catch (error) {
    console.error(
      `Error al eliminar imagen antigua para el item ${id}:`,
      error,
    );
    // No bloqueamos la actualización si la imagen antigua no se encuentra
  }

  // Actualizar propiedades
  if (title !== undefined) currentItem.title = title;
  if (subtitle !== undefined) currentItem.subtitle = subtitle;
  if (link !== undefined) currentItem.link = link;
  if (order !== undefined) currentItem.order = parseInt(order, 10);
  if (isActive !== undefined) currentItem.isActive = isActive === "true";

  db[itemIndex] = currentItem;
  res.status(200).json(currentItem);
};

export const deleteItem = async (req: Request, res: Response) => {
  const { id } = req.params;
  const itemIndex = db.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ message: "Item no encontrado." });
  }

  const deletedSplice = db.splice(itemIndex, 1);
  const deletedItem = deletedSplice[0]!;

  // Eliminar imágenes asociadas del sistema de archivos
  try {
    await fs.unlink(
      path.join("uploads/carousel", path.basename(deletedItem.desktopImageUrl)),
    );
    if (deletedItem.mobileImageUrl) {
      await fs.unlink(
        path.join(
          "uploads/carousel",
          path.basename(deletedItem.mobileImageUrl),
        ),
      );
    }
  } catch (error) {
    console.error(
      `Error al eliminar archivos de imagen para el item ${id}:`,
      error,
    );
    // No devolvemos un error al cliente si los archivos no existían, pero sí lo registramos.
  }

  res.status(204).send(); // 204 No Content
};
