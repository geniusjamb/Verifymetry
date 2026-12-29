import { NestFactory } from "@nestjs/core";
import { Logger } from "@nestjs/common";
import { Worker } from "bullmq";
import IORedis from "ioredis";
import { WorkerModule } from "./worker/worker.module";
import { OutboxProcessor } from "./worker/outbox.processor";

async function bootstrap() {
  const log = new Logger("Worker");
  const app = await NestFactory.createApplicationContext(WorkerModule);
  const processor = app.get(OutboxProcessor);
  processor.start();

  const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
    maxRetriesPerRequest: null,
  });
  const worker = new Worker(
    "verifyme-jobs",
    async (job) => {
      if (job.name === "order.queued") {
        await processor.processOrderQueued(job.data as { orderId: string; adapterKey: string });
      }
    },
    { connection },
  );
  worker.on("failed", (job, err) => log.error(`Job ${job?.id} failed: ${err.message}`));
  log.log("VerifyMe worker started");
}

bootstrap();
