import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runWorkerLogic, RunJob } from './queue';

console.log('[Worker] Starting up...');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null
});

// The worker is instantiated here, listening to the 'runs' queue
const worker = new Worker<RunJob>('runs', runWorkerLogic, {
    connection,
    concurrency: 5, // Process up to 5 jobs concurrently
    removeOnComplete: { count: 1000 }, // Keep last 1000 completed jobs
    removeOnFail: { count: 5000 },    // Keep last 5000 failed jobs
});

worker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
    if (job) {
        console.error(`[Worker] Job ${job.id} has failed with ${err.message}`);
    } else {
        console.error(`[Worker] A job has failed with ${err.message}`);
    }
});

console.log('[Worker] Worker started and listening for jobs on the "runs" queue.');

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('[Worker] Closing worker...');
    await worker.close();
    console.log('[Worker] Worker closed.');
    process.exit(0);
});
