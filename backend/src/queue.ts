import { Queue, Worker, QueueScheduler, Job } from 'bullmq';
import IORedis from 'ioredis';

// Note: In a real app, you'd pull this from env vars or a config file.
// The docker-compose file provides REDIS_URL, so we can use that.
const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null // Important for BullMQ
});

export const runsQueue = new Queue('runs', { connection });

// A scheduler is required for repeatable jobs and delayed jobs.
new QueueScheduler('runs', { connection });

export type RunJob = { runId: string };

// This is the worker logic. It will be moved to its own file (worker.ts)
// but for now, we can define it here as per the blueprint.
// When we create worker.ts, we will instantiate the worker there.
export const runWorkerLogic = async (job: Job<RunJob>) => {
  // 1) load run + workflow JSON from DB
  // 2) execute nodes in order (BFS/Topo sort)
  // 3) enqueue node-jobs (another queue) or execute them inline for simplicity initially
  console.log(`[Worker] Executing run ${job.data.runId}. Job ID: ${job.id}`);
  // Simulate work
  await new Promise(resolve => setTimeout(resolve, 1000));
  console.log(`[Worker] Finished run ${job.data.runId}.`);
};
