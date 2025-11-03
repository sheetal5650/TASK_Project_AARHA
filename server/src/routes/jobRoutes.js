import { Router } from 'express';
import Job from '../models/Job.js';

const router = Router();

router.get('/', async (req, res, next) => {
	try {
		const limit = Math.min(Number(req.query.limit || 100), 1000);
		const jobs = await Job.find({}).sort({ updatedAt: -1 }).limit(limit).lean();
		res.json({ jobs });
	}catch(err){
		next(err);
	}
});

export default router;

