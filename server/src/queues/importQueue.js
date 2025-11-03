import { createQueue } from '../lib/redis.js';

export const IMPORT_QUEUE = 'import-jobs-queue';

let _importQueue = null;

export function getImportQueue() {
	if (!_importQueue) {
		try {
			_importQueue = createQueue(IMPORT_QUEUE);
		} catch (err) {
			console.error('Failed to create import queue (Redis may not be running):', err.message);
			throw err;
		}
	}
	return _importQueue;
}

// For backward compatibility
export const importQueue = new Proxy({}, {
	get(target, prop) {
		const queue = getImportQueue();
		return queue[prop];
	}
});

