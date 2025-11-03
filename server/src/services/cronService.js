import cron from 'node-cron';
import { DEFAULT_FEEDS } from './xmlFeedService.js';
import { enqueueMultiple } from './importService.js';

export function startCron(){
	// Run at the top of every hour
	cron.schedule('0 * * * *', async () => {
		await enqueueMultiple(DEFAULT_FEEDS);
	});
}

