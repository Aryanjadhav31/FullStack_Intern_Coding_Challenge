import { Router } from 'express';
import { getOwnerDashboard } from '../controllers/ownerController.js';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

// Protect store owner routes
router.use(authenticateToken, requireRole('STORE_OWNER'));

router.get('/dashboard', getOwnerDashboard);

export default router;
