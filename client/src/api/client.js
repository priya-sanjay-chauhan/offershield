import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  timeout: 10000,
});

// Turns any axios error into one readable message for the UI
export function getErrorMessage(err) {
  if (err.response?.data?.errors) return err.response.data.errors.join(" • ");
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ECONNABORTED")
    return "The server took too long to respond.";
  if (err.request) return "Cannot reach the server. Is the backend running?";
  return "Something went wrong.";
}

export const createCheck = (data) =>
  api.post("/checks", data).then((r) => r.data);
export const getChecks = (riskLevel) =>
  api
    .get("/checks", { params: riskLevel ? { riskLevel } : {} })
    .then((r) => r.data);
export const createReport = (data) =>
  api.post("/reports", data).then((r) => r.data);
export const getReports = () => api.get("/reports").then((r) => r.data);
