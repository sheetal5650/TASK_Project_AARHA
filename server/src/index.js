import http from 'http';
import dotenv from 'dotenv';
import app from './server.js';
import { connectToDatabase } from './lib/db.js';
import { startCron } from './services/cronService.js';
import { createSocketServer } from './socket.js';
// Worker will be started after server is ready

dotenv.config();

const port = process.env.PORT || 4000;

async function bootstrap() {
	try {
		await connectToDatabase();
		console.log('✓ Connected to MongoDB');
	} catch (err) {
		console.error('✗ MongoDB connection failed:', err.message);
		process.exit(1);
	}
	
	const httpServer = http.createServer(app);
	createSocketServer(httpServer);
	
	httpServer.listen(port, async () => {
		console.log(`✓ Server listening on port ${port}`);
		// Try to start worker (non-blocking)
		setTimeout(async () => {
			try {
				const { startWorker } = await import('./workers/importProcessor.js');
				startWorker();
			} catch (err) {
				console.warn('⚠ Worker not started (Redis may not be available):', err.message);
			}
		}, 1000);
	});
	
	startCron();
}

bootstrap().catch((err) => {
	// eslint-disable-next-line no-console
	console.error('Fatal startup error', err);
	process.exit(1);
});

