import express from 'express';
import { runsQueue } from './queue';
import './connectors/http'; // This ensures the connector is registered on startup

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// This is the webhook trigger endpoint.
// In a real app, this would be dynamically generated or mapped to a specific workflow trigger.
app.post('/webhook/:workflowId', async (req, res) => {
  try {
    const { workflowId } = req.params;
    const body = req.body;

    console.log(`[API] Webhook received for workflow ${workflowId}`);

    // In a real implementation, you would:
    // 1. Validate workflowId and find the corresponding trigger node.
    // 2. Verify the webhook signature if applicable.
    // 3. Create a 'run' record in the Postgres database.
    // For this MVP, we'll just generate a run ID and enqueue the job.

    const runId = `run_${Date.now()}`;
    console.log(`[API] Creating run ${runId} and adding to queue.`);

    // Add the job to the queue
    await runsQueue.add('start_run', { runId, triggerPayload: body }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });

    res.status(202).json({ runId, accepted: true, message: "Workflow run has been queued." });
  } catch (error) {
    console.error('[API] Error processing webhook:', error);
    res.status(500).json({ accepted: false, message: "Internal Server Error" });
  }
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`[API] Server is running on http://localhost:${PORT}`);
  console.log(`[API] Webhook endpoint available at /webhook/:workflowId`);
});
