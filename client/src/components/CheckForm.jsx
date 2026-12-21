import { useState } from "react";
import { createCheck, getErrorMessage } from "../api/client";
import ResultCard from "./ResultCard";

const EMPTY = { companyName: "", senderEmail: "", stipend: "", offerText: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Client-side checks give instant feedback; the server validates again
function validate(form) {
  if (!form.companyName.trim()) return "Company name is required.";
  if (!EMAIL_RE.test(form.senderEmail.trim()))
    return "Enter a valid sender email.";
  if (form.stipend !== "" && Number(form.stipend) < 0)
    return "Stipend cannot be negative.";
  if (form.offerText.trim().length < 30)
    return "Paste at least 30 characters of the offer message.";
  return "";
}

export default function CheckForm() {
  const [form, setForm] = useState(EMPTY);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = validate(form);
    if (msg) {
      setError(msg);
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const data = await createCheck({
        ...form,
        stipend: form.stipend === "" ? 0 : Number(form.stipend),
      });
      setResult(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Check an offer</h2>
        <label>
          Company name
          <input
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
            placeholder="e.g. TechJobs Pvt Ltd"
          />
        </label>
        <label>
          Sender email
          <input
            name="senderEmail"
            type="email"
            value={form.senderEmail}
            onChange={handleChange}
            placeholder="hr@company.com"
          />
        </label>
        <label>
          Stipend per month in ₹ (optional)
          <input
            name="stipend"
            type="number"
            min="0"
            value={form.stipend}
            onChange={handleChange}
            placeholder="15000"
          />
        </label>
        <label>
          Offer message
          <textarea
            name="offerText"
            rows="7"
            value={form.offerText}
            onChange={handleChange}
            placeholder="Paste the full email or WhatsApp message here..."
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Check risk"}
        </button>
      </form>

      {result ? (
        <ResultCard check={result} />
      ) : (
        <div className="card muted">Your risk report will appear here.</div>
      )}
    </div>
  );
}
