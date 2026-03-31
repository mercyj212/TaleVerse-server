import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { authRoutes } from './routes/auth.routes.js';
import { storyRoutes } from './routes/story.routes.js';
import { adminRoutes } from './routes/admin.routes.js';

const app = express();

// Security headers
app.use(helmet());

// CORS — only allow your frontend origin
app.use(cors({
  origin: process.env.CLIENT_ORIGIN,
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser()); // Parse httpOnly cookies (refresh token)
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/admin', adminRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
