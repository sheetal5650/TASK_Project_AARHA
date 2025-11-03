import { getImportQueue } from '../queues/importQueue.js';
import { fetchFeed } from './xmlFeedService.js';

export async function enqueueFeed(feedUrl){
	let importQueue;
	try {
		importQueue = getImportQueue();
	} catch (err) {
		throw new Error('Import queue is not available. Redis may not be running.');
	}
	const items = await fetchFeed(feedUrl);
	const batchSize = Number(process.env.FEED_BATCH_SIZE || 100);
	let start = 0;
	const jobs = [];
	while (start < items.length){
		const slice = items.slice(start, start + batchSize);
		jobs.push(importQueue.add('import-batch', { feedUrl, items: slice }, {
			attempts: 5,
			backoff: { type: 'exponential', delay: 2000 },
			removeOnComplete: 1000,
			removeOnFail: 5000,
		}));
		start += batchSize;
	}
	return { total: items.length, jobsEnqueued: jobs.length };
}

export async function enqueueMultiple(feeds){
	const results = await Promise.all(feeds.map((f) => enqueueFeed(f)));
	const totalFetched = results.reduce((a,b)=>a + b.total, 0);
	const batches = results.reduce((a,b)=>a + b.jobsEnqueued, 0);
	return { totalFetched, batches };
}

