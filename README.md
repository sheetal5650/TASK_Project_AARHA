# Artha Job Importer

A scalable job import system that pulls data from external XML feed APIs, queues jobs using Redis/BullMQ, imports them into MongoDB using worker processes, and provides an Admin UI to view Import History.

## Project Structure

```
/client       # Frontend app (Next.js 14)
/server       # Backend app (Node.js Express)
/docs         # Documentation and architecture
/README.md    # This file
```

## Features

- ✅ Fetches jobs from 9 external XML feed APIs
- ✅ Automated hourly cron job for imports
- ✅ Queue-based background processing with Redis + BullMQ
- ✅ MongoDB storage with Mongoose ODM
- ✅ Import History tracking with detailed metrics
- ✅ Real-time updates via Socket.IO (bonus)
- ✅ Retry logic with exponential backoff (bonus)
- ✅ Configurable batch size and concurrency (bonus)
- ✅ Docker Compose for local development

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first CSS framework
- **SWR** - Data fetching and caching

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **BullMQ** - Job queue management
- **Redis** - Queue store
- **Socket.IO** - Real-time communication (bonus)

## Prerequisites

- Node.js 18+ and npm
- Docker Desktop (for MongoDB and Redis)
- Git

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Task_Project
```

### 2. Start Database Services (MongoDB & Redis)

Using Docker Compose:

```bash
docker-compose up -d
```

This starts:
- MongoDB on port `27017`
- Redis on port `6379`

### 3. Setup Backend (Server)

```bash
cd server
npm install
```

Create a `.env` file (optional - defaults work for local development):

```env
MONGODB_URI=mongodb://localhost:27017/artha_job_importer
REDIS_URL=redis://localhost:6379
PORT=4000
QUEUE_CONCURRENCY=5
FEED_BATCH_SIZE=100
```

Start the server:

```bash
npm run dev
```

The server will start on `http://localhost:4000`

### 4. Setup Frontend (Client)

Open a new terminal:

```bash
cd client
npm install
```

Create a `.env.local` file (optional):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the client:

```bash
npm run dev
```

The client will start on `http://localhost:3000`

## Usage

### Access the Application

1. Open your browser: `http://localhost:3000`
2. **Dashboard**: View statistics and quick links
3. **Import History** (`/imports`): View all import runs with detailed metrics
4. **Jobs** (`/jobs`): Browse and search imported job listings

### Manual Import Trigger

- Click "Start Import" button on the Import History page
- Or use the API endpoint: `POST http://localhost:4000/api/import/start`

### Automatic Imports

- The system automatically runs imports every hour (cron job)
- First import starts when the server starts (if Redis is available)

## API Endpoints

### Import
- `POST /api/import/start` - Trigger manual import
- `GET /api/import/logs` - Get import history

### Jobs
- `GET /api/jobs?limit=100` - Get job listings

### Health
- `GET /health` - Server health check

## Environment Variables

### Server (.env)
- `MONGODB_URI` - MongoDB connection string (default: `mongodb://localhost:27017/artha_job_importer`)
- `REDIS_URL` - Redis connection string (default: `redis://localhost:6379`)
- `PORT` - Server port (default: `4000`)
- `QUEUE_CONCURRENCY` - Worker concurrency (default: `5`)
- `FEED_BATCH_SIZE` - Batch size for processing (default: `100`)
- `ALLOWED_ORIGIN` - CORS allowed origin (default: `*`)

### Client (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL (default: `http://localhost:4000`)

## Architecture

See `docs/architecture.md` for detailed system design and architecture decisions.

### Key Design Decisions

1. **Queue-Based Processing**: Uses BullMQ with Redis for reliable background job processing
2. **Modular Architecture**: Clear separation between services, routes, models, workers, and queues
3. **Scalable Design**: Stateless workers allow horizontal scaling
4. **Error Handling**: Comprehensive error logging with retry logic
5. **Real-time Updates**: Socket.IO for live import progress (bonus feature)

## Import History Tracking

Each import run logs:
- `timestamp` (importDateTime)
- `totalFetched` - Items fetched from feed
- `totalImported` - Successfully inserted jobs (new + updated)
- `newJobs` - New records created
- `updatedJobs` - Records updated
- `failedJobs` - Failed records count
- `failedReasons` - Array of error messages (up to 20 per batch)

All logs stored in `import_logs` MongoDB collection.

## Bonus Features Implemented

1. ✅ **Real-time updates** using Socket.IO
2. ✅ **Retry logic** with exponential backoff (5 attempts, 2s base delay)
3. ✅ **Configurable batch size** via `FEED_BATCH_SIZE` env var
4. ✅ **Configurable concurrency** via `QUEUE_CONCURRENCY` env var
5. ✅ **Deployment ready** - Environment variables for MongoDB Atlas & Redis Cloud

## Deployment

### Backend (Render/Railway/Heroku)

1. Set environment variables:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `REDIS_URL` (Redis Cloud connection string)
   - `PORT` (assigned by platform)

2. Deploy with: `npm start`

### Frontend (Vercel)

1. Set environment variable:
   - `NEXT_PUBLIC_API_URL` (your backend URL)

2. Deploy automatically via Git push

## Assumptions

1. **XML Feed Format**: Supports both RSS and Atom feed formats
2. **Job Deduplication**: Uses `jobId` (derived from GUID/link) for deduplication
3. **Batch Processing**: Processes jobs in batches of 100 by default
4. **Error Tolerance**: Continues processing even if some jobs fail
5. **Database**: Uses MongoDB with single collection for jobs (`jobs`) and logs (`import_logs`)

## Development

### Running in Development Mode

- **Server**: `npm run dev` (uses nodemon for auto-restart)
- **Client**: `npm run dev` (Next.js dev server with hot reload)

### Testing the System

1. Start all services (MongoDB, Redis, Server, Client)
2. Trigger a manual import from the UI
3. Monitor the Import History page for updates
4. Check the Jobs page to see imported listings

## Troubleshooting

### MongoDB Connection Error
- Ensure Docker Compose is running: `docker-compose up -d`
- Check MongoDB is accessible: `docker ps`

### Redis Connection Error
- Ensure Redis container is running: `docker ps`
- Check Redis connection: `redis-cli ping` (if redis-cli installed)

### Worker Not Starting
- Ensure Redis is running before starting the server
- Check server logs for error messages

### No Data Showing
- Wait for first import to complete (or trigger manually)
- Check server logs for import progress
- Verify MongoDB has data: `docker exec -it <mongo-container> mongosh`

## License

Private project - All rights reserved
