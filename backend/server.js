import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import movieRouter from './routes/movieRoute.js';
import aiRouter from './routes/aiRoute.js';
import { publicRouter as publicRatingRouter, protectedRouter as protectedRatingRouter } from './routes/ratingRoute.js';
import { publicRouter as publicUserRouter, protectedRouter as protectedUserRouter, adminRouter as adminUserRouter } from './routes/userRoute.js';
import { publicRouter as publicReviewRouter, protectedRouter as protectedReviewRouter, adminRouter as adminReviewRouter } from './routes/reviewRoute.js';

// Env vars load and init
dotenv.config()

// Some Express shit
const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging queries to server
app.use((req, res, next) => {
  console.log('\n=== Incoming Request To Server ==========================');
  console.log(`${req.method} ${req.url}`);
  // console.log('Headers:', req.headers);
  // console.log('Body:', req.body);
  console.log('==========================================================\n');
  next();
});

const PORT = process.env.PORT || 5000;

// Routes - спочатку публічні, потім захищені
app.use('/api/movies', movieRouter);
app.use('/api/ai', aiRouter);
app.use('/api/users', publicUserRouter);
app.use('/api/ratings', publicRatingRouter);
app.use('/api/reviews', publicReviewRouter);
app.use('/api/users', protectedUserRouter);
app.use('/api/ratings', protectedRatingRouter);
app.use('/api/reviews', protectedReviewRouter);
app.use('/api/admin/users', adminUserRouter);
app.use('/api/admin/reviews', adminReviewRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});