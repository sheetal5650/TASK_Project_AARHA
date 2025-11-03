import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import importRoutes from './routes/importRoutes.js';
import jobRoutes from './routes/jobRoutes.js';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*'}));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/import', importRoutes);
app.use('/api/jobs', jobRoutes);

export default app;

