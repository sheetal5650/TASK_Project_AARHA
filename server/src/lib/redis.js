import { Queue, Worker } from 'bullmq';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connection = redisUrl.includes('://') 
	? { url: redisUrl }
	: { 
		host: process.env.REDIS_HOST || 'localhost',
		port: process.env.REDIS_PORT ? Number(process.env.REDIS_PORT) : 6379,
	};

export function createQueue(name){
	const queue = new Queue(name, { connection });
	return queue;
}

export function createWorker(name, processor, opts={}){
	return new Worker(name, processor, { connection, ...opts });
}

