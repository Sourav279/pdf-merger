import axios from "axios";

const API = "http://localhost:5000/api";

export const createJob = async (files) => {
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));

  const res = await axios.post(`${API}/merge`, formData);
  return res.data.jobId;
};

export const getStatus = async (jobId) => {
  const res = await axios.get(`${API}/status/${jobId}`);
  return res.data.status;
};

export const downloadFile = async (jobId) => {
  const res = await axios.get(`${API}/download/${jobId}`, {
    responseType: "blob",
  });
  return res.data;
};
