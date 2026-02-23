import { Request, Response } from "express";
import { CarouselItem } from "../models/carousel.model";
export declare let db: CarouselItem[];
export declare const getPublicItems: (req: Request, res: Response) => void;
export declare const createItem: (req: Request, res: Response) => Response<any, Record<string, any>> | undefined;
export declare const updateItem: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteItem: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=carousel.controller.d.ts.map