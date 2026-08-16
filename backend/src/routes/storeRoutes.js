import { Router } from 'express';
import { getStoresForUser, submitOrUpdateRating } from '../controllers/storeController.js';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware.js';
import { submitRatingSchema, validateBody } from '../validators/schemas.js';

const router = Router();

// Protect normal user routes
router.use(authenticateToken, requireRole('NORMAL_USER'));

router.get('/', getStoresForUser);
router.post('/:storeId/ratings', validateBody(submitRatingSchema), submitOrUpdateRating);
router.put('/:storeId/ratings', validateBody(submitRatingSchema), submitOrUpdateRating);

export default router;
