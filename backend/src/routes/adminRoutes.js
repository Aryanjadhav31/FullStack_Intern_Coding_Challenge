import { Router } from 'express';
import {
  createStore,
  createUser,
  getDashboardStats,
  getStores,
  getUserById,
  getUsers,
} from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware.js';
import {
  adminCreateUserSchema,
  createStoreSchema,
  validateBody,
} from '../validators/schemas.js';

const router = Router();

// Protect all admin routes
router.use(authenticateToken, requireRole('ADMIN'));

router.get('/dashboard', getDashboardStats);
router.post('/users', validateBody(adminCreateUserSchema), createUser);
router.post('/stores', validateBody(createStoreSchema), createStore);
router.get('/users', getUsers);
router.get('/stores', getStores);
router.get('/users/:id', getUserById);

export default router;
