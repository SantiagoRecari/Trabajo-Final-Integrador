// src/routes/carousel.routes.ts

import { Router } from 'express';
import * as carouselController from '../controllers/carousel.controller';
import { upload } from '../config/multer';
import { requireAdmin } from '../middleware/auth.middleware'; // Usar el requireAdmin existente
import { validateCarouselItem } from '../middleware/validation.middleware';

const router = Router();

// --- Rutas Públicas ---
router.get('/public', carouselController.getPublicItems);

// --- Rutas de Administración (Protegidas) ---
const adminRouter = Router();

adminRouter.post(
  '/',
  [requireAdmin, upload, validateCarouselItem],
  carouselController.createItem
);

adminRouter.put(
  '/:id',
  [requireAdmin, upload, validateCarouselItem],
  carouselController.updateItem
);

adminRouter.delete(
  '/:id',
  [requireAdmin],
  carouselController.deleteItem
);


// Combinamos las rutas públicas y de admin bajo prefijos
const mainRouter = Router();
mainRouter.use('/carousel', router);
mainRouter.use('/admin/carousel', adminRouter);


export default mainRouter;
