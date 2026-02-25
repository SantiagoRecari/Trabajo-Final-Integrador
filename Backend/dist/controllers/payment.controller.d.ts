import { Request, Response } from "express";
export declare const createPreference: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const handleMercadopagoWebhook: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const getReservationStatus: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const cancelReservation: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export declare const expirePendingReservations: (_req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=payment.controller.d.ts.map