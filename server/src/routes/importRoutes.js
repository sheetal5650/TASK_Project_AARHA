import { Router } from 'express';
import ImportLog from '../models/ImportLog.js';
import { DEFAULT_FEEDS } from '../services/xmlFeedService.js';
import { enqueueMultiple } from '../services/importService.js';

const router = Router();

router.post('/start', async (req, res, next) => {
	try {
		const feeds = Array.isArray(req.body?.feeds) && req.body.feeds.length ? req.body.feeds : DEFAULT_FEEDS;
		const result = await enqueueMultiple(feeds);
		res.json({ message: 'Import started', ...result, feeds });
	}catch(err){
		next(err);
	}
});

router.get('/logs', async (_req, res, next) => {
	try {
		const logs = await ImportLog.find({}).sort({ createdAt: -1 }).limit(500).lean();
		res.json({ logs });
	}catch(err){
		next(err);
	}
});

export default router;

