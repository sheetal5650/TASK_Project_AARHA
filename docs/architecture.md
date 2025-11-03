## Architecture Overview

- Client: `Next.js 14` + `Tailwind CSS`
- Server: `Express.js` + `Mongoose` + `BullMQ` + `node-cron`
- Data: `MongoDB` for jobs and import logs
- Queue: `Redis` used by BullMQ
- Optional realtime: `Socket.IO`

### Data Flow
1. API `/api/import/start` or hourly cron triggers import.
2. Server fetches each XML feed, converts to JSON via `xml2js`, normalizes items.
3. Items are chunked and enqueued to `BullMQ` (`import-jobs-queue`).
4. Worker `importProcessor` upserts into `Job` collection. Each batch writes an `ImportLog` summary row.
5. Client reads `/api/import/logs` to render the Import History table. Optional Socket.IO can push updates.

### Error Handling & Retry Strategy
- Each queued job has `attempts: 5` with exponential backoff (2s base).
- Worker wraps each upsert in try/catch and counts failures with reasons limited to 20 per batch.
- Logs are persisted even when some items fail.

### Scalability
- BullMQ allows horizontal scaling by running multiple worker replicas (configurable `QUEUE_CONCURRENCY`).
- Feeds are chunked (`FEED_BATCH_SIZE`) enabling micro-batching.
- The worker is stateless and can be deployed as a separate microservice. API/worker can scale independently.
- Redis and MongoDB can be managed services (Redis Cloud, MongoDB Atlas).

### Collections
- `jobs` with fields: `jobId`, `title`, `company`, `location`, `description`, `postedAt`, `sourceUrl`, `lastUpdated`.
- `importlogs` with fields: `fileName`, `importDateTime`, `totalFetched`, `totalImported`, `newJobs`, `updatedJobs`, `failedJobs`, `failedReasons`.

### Deployment
- Backend: Render or any Node host. Configure env `MONGODB_URI`, `REDIS_URL`, `PORT`.
- Frontend: Vercel with env `NEXT_PUBLIC_API_URL` pointing to the backend URL.

### Docker Compose (dev)
- Include `mongo` and `redis` services. Server can connect via `mongodb://mongo:27017` and `redis://redis:6379` in container networks.

