import express from 'express';
import cors from 'cors';
import { chatRouter } from './routes/chat.js';
import { resumeRouter } from './routes/resume.js';
import dotenv from 'dotenv';
dotenv.config();


const app = express();
const PORT = process.env.PORT

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));

app.use('/api/chat', chatRouter);
app.use('/api/resume', resumeRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Resume Builder API running on http://localhost:${PORT}`);
});