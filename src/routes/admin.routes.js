import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimiter.js';
import { uploadModel, uploadImage } from '../middleware/upload.js';
import {
  getStories, getStory, createStory, updateStory,
  deleteStory, uploadModelAsset, uploadImageAsset,
} from '../controllers/admin.controller.js';

export const adminRoutes = Router();

// All admin routes require authentication
adminRoutes.use(requireAuth, apiLimiter);

adminRoutes.get('/stories', getStories);
adminRoutes.get('/stories/:id', getStory);
adminRoutes.post('/stories', createStory);
adminRoutes.put('/stories/:id', updateStory);
adminRoutes.delete('/stories/:id', deleteStory);

// Asset uploads
adminRoutes.post('/upload/model', uploadModel.single('model'), uploadModelAsset);
adminRoutes.post('/upload/image', uploadImage.single('image'), uploadImageAsset);
