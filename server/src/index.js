import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import documentRoutes from './routes/documentRoutes.js';
import summarizeRoutes from './routes/summarizeRoutes.js';
import quizRoutes from './routes/quizRoutes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/documents', documentRoutes);
app.use('/api/summarize', summarizeRoutes);
app.use('/api/quiz', quizRoutes);

// centralized error handler (e.g. multer file-type rejections)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`[server] listening on port ${PORT}`));
  })
  .catch((err) => {
    console.error('[db] connection failed', err);
    process.exit(1);
  });
