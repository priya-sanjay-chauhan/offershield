import { useEffect, useState } from "react";
import { createReport, getReports, getErrorMessage } from "../api/client";

const EMPTY = { senderEmail: "", companyName: "", reason: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ReportForm() {
  const [form, setForm] = useState(EMPTY);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const loadReports = () =>
    getReports()
      .then((data) => setReports(data.reports))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadReports();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    if (!EMAIL_RE.test(form.senderEmail.trim()))
      return setError("Enter a valid sender email.");
    if (form.reason.trim().length < 10)
      return setError("Reason must be at least 10 characters.");

    setError("");
    setLoading(true);
    try {
      await createReport(form);
      setSuccess(
        "Thank you! Future checks from this sender will show your report.",
      );
      setForm(EMPTY);
      loadReports();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Report a scam</h2>
        <label>
          Sender email
          <input
            name="senderEmail"
            type="email"
            value={form.senderEmail}
            onChange={handleChange}
            placeholder="scammer@example.com"
          />
        </label>
        <label>
          Company name (optional)
          <input
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
          />
        </label>
        <label>
          What happened?
          <textarea
            name="reason"
            rows="4"
            value={form.reason}
            onChange={handleChange}
            placeholder="e.g. Asked me to pay ₹1999 as registration fee"
          />
        </label>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit report"}
        </button>
      </form>

      <div className="card">
        <h2>Recent reports</h2>
        {reports.length === 0 && <p>No reports yet.</p>}
        <ul className="list">
          {reports.map((r) => (
            <li key={r._id}>
              <div>
                <strong>{r.companyName || r.senderEmail}</strong>
                <br />
                <small>{r.reason}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
