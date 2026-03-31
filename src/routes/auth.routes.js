import { Router } from 'express';
import { login, refresh, logout } from '../controllers/auth.controller.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { body } from 'express-validator';
import { handleValidation } from '../middleware/validate.js';

export const authRoutes = Router();

authRoutes.post('/login',
  loginLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 1 }).trim(),
  ],
  handleValidation,
  login
);

authRoutes.post('/refresh', refresh);
authRoutes.post('/logout', logout);
