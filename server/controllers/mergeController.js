const queue = require("../queue");
const redis = require("../config/redis");
const logger = require("../config/logger");

exports.createJob = async (req, res, next) => {
  try {
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: "Minimum 2 PDFs required" });
    }

    const job = await queue.add("merge", {
      files: req.files.map((f) => f.buffer.toString("base64")),
    });

    logger.info(`Job created: ${job.id}`);

    res.json({ jobId: job.id });
  } catch (err) {
    next(err);
  }
};

exports.getStatus = async (req, res) => {
  const jobId = req.params.id;
  const status = await redis.get(`job:${jobId}:status`);

  res.json({ status: status || "pending" });
};

exports.downloadFile = async (req, res) => {
  const jobId = req.params.id;
  const file = await redis.getBuffer(`job:${jobId}:file`);

  if (!file) {
    return res.status(404).json({ error: "File not ready" });
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=merged.pdf");
  res.send(file);
};
