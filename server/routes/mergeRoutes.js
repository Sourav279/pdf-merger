const express = require("express");
const upload = require("../middleware/upload");
const {
  createJob,
  getStatus,
  downloadFile,
} = require("../controllers/mergeController");

const router = express.Router();

router.post("/merge", upload.array("files", 10), createJob);
router.get("/status/:id", getStatus);
router.get("/download/:id", downloadFile);

module.exports = router;
