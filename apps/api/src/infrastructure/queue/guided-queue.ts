import { Queue, Worker } from "bullmq";
import { connection } from "./connection.js";

const QUEUE = "guided";
export type GuidedJob = { courseId: string; transcript?: string };

let queue: Queue | undefined; // created on first use, like the generation queue

// The transcript lives only in the job, which is removed when it ends: we keep the course, not the video's words.
export const enqueueGuidedDraft = (job: GuidedJob) =>
  (queue ??= new Queue(QUEUE, { connection })).add("draft", job, { jobId: job.courseId, removeOnComplete: true, removeOnFail: true });

// Mostly waiting for the learner's AI provider, so many can run side by side.
export const startGuidedWorker = (run: (job: GuidedJob) => Promise<void>) =>
  new Worker<GuidedJob>(QUEUE, (job) => run(job.data), { connection, concurrency: 10 });
