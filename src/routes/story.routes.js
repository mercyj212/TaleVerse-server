import { Router } from 'express';
import { getStoryBySlug, getPublishedStories } from '../controllers/story.controller.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

export const storyRoutes = Router();

storyRoutes.use(apiLimiter);

storyRoutes.get('/', getPublishedStories);
storyRoutes.get('/:slug', getStoryBySlug);
