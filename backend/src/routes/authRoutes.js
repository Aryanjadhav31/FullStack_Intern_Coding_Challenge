import { Router } from 'express';
import { login, logout, signup, updatePassword } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  loginSchema,
  signupSchema,
  updatePasswordSchema,
  validateBody,
} from '../validators/schemas.js';

const router = Router();

router.post('/signup', validateBody(signupSchema), signup);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', authenticateToken, logout);
router.put('/update-password', authenticateToken, validateBody(updatePasswordSchema), updatePassword);

export default router;
