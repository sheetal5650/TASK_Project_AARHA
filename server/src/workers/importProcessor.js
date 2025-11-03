import { createWorker } from '../lib/redis.js';
import { IMPORT_QUEUE, getImportQueue } from '../queues/importQueue.js';
import Job from '../models/Job.js';
import ImportLog from '../models/ImportLog.js';

const concurrency = Number(process.env.QUEUE_CONCURRENCY || 5);

const aggregateByFeed = new Map();

async function processBatch(job){
	const { feedUrl, items } = job.data;
	let newJobs = 0;
	let updatedJobs = 0;
	let failedJobs = 0;
	const failedReasons = [];

	for (const item of items){
		try {
			const upsert = await Job.findOneAndUpdate(
				{ jobId: item.jobId },
				{ ...item, lastUpdated: new Date() },
				{ new: true, upsert: true, setDefaultsOnInsert: true }
			);
			if (upsert.createdAt && Math.abs(upsert.createdAt - upsert.updatedAt) < 1000){
				newJobs += 1;
			}else{
				updatedJobs += 1;
			}
		}catch(err){
			failedJobs += 1;
			failedReasons.push(String(err.message || err));
		}
	}

	const agg = aggregateByFeed.get(feedUrl) || { totalFetched: 0, newJobs: 0, updatedJobs: 0, failedJobs: 0, failedReasons: [] };
	agg.totalFetched += items.length;
	agg.newJobs += newJobs;
	agg.updatedJobs += updatedJobs;
	agg.failedJobs += failedJobs;
	agg.failedReasons.push(...failedReasons.slice(0, 20));
	aggregateByFeed.set(feedUrl, agg);

	// After last batch of a feed processed we cannot easily know; keep lightweight and persist per batch as ImportLog entries
	await ImportLog.create({
		fileName: feedUrl,
		totalFetched: items.length,
		totalImported: newJobs + updatedJobs,
		newJobs,
		updatedJobs,
		failedJobs,
		failedReasons: failedReasons.slice(0, 20)
	});

	return { newJobs, updatedJobs, failedJobs };
}

export function startWorker(){
	try {
		// Ensure queue exists first
		getImportQueue();
		const worker = createWorker(IMPORT_QUEUE, processBatch, {
			concurrency,
			settings: { backoffStrategies: {} }
		});
		worker.on('error', (err) => {
			console.error('Worker error:', err.message);
		});
		console.log('✓ Import worker started');
		return worker;
	} catch (err) {
		console.warn('⚠ Failed to start worker (Redis may not be running):', err.message);
		return null;
	}
}

