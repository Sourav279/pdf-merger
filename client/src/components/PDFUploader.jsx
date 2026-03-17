import { useState, useEffect } from "react";
import { createJob, getStatus, downloadFile } from "../services/api";

export default function PDFUploader() {
  const [files, setFiles] = useState([]);
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === "application/pdf",
    );
    setFiles((prev) => [...prev, ...dropped]);
  };

  const moveFile = (index, direction) => {
    const newFiles = [...files];
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    [newFiles[index], newFiles[target]] = [newFiles[target], newFiles[index]];
    setFiles(newFiles);
  };

  const handleMerge = async () => {
    if (files.length < 2) return alert("Upload at least 2 PDFs");

    setLoading(true);
    const id = await createJob(files);
    setJobId(id);
    setStatus("pending");
    setLoading(false);
  };

  useEffect(() => {
    if (!jobId) return;

    const interval = setInterval(async () => {
      const s = await getStatus(jobId);
      setStatus(s);

      if (s === "completed" || s === "failed") {
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId]);

  const handleDownload = async () => {
    const blob = await downloadFile(jobId);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "merged.pdf";
    a.click();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6">PDF Merger</h1>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="w-full max-w-xl p-10 border-2 border-dashed rounded-xl bg-white text-center"
      >
        Drag & Drop PDFs Here
      </div>

      <div className="mt-4 w-full max-w-xl">
        {files.map((f, i) => (
          <div
            key={i}
            className="flex justify-between items-center bg-white p-2 mb-2 rounded shadow"
          >
            <span>{f.name}</span>
            <div className="space-x-2">
              <button onClick={() => moveFile(i, -1)}>⬆</button>
              <button onClick={() => moveFile(i, 1)}>⬇</button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleMerge}
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded"
        disabled={loading}
      >
        {loading ? "Submitting..." : "Merge PDFs"}
      </button>

      {status && (
        <div className="mt-4 text-lg">
          Status: <b>{status}</b>
        </div>
      )}

      {status === "completed" && (
        <button
          onClick={handleDownload}
          className="mt-4 px-6 py-2 bg-green-600 text-white rounded"
        >
          Download PDF
        </button>
      )}
    </div>
  );
}
