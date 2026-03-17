require("dotenv").config();
const { Worker } = require("bullmq");
const { PDFDocument } = require("pdf-lib");
const redis = require("../server/config/redis");
const logger = require("../server/config/logger");

const worker = new Worker(
  "pdf-merge",
  async (job) => {
    try {
      await redis.set(`job:${job.id}:status`, "processing");

      const merged = await PDFDocument.create();

      for (const file of job.data.files) {
        const pdf = await PDFDocument.load(Buffer.from(file, "base64"));
        const pages = await merged.copyPages(pdf, pdf.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }

      const bytes = await merged.save();

      await redis.set(`job:${job.id}:file`, Buffer.from(bytes));
      await redis.set(`job:${job.id}:status`, "completed");

      logger.info(`Job completed: ${job.id}`);
    } catch (err) {
      await redis.set(`job:${job.id}:status`, "failed");
      logger.error(err);
    }
  },
  {
    connection: {
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: process.env.REDIS_PORT || 6379,
    },
  },
);
