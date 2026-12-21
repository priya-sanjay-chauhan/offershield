import { useEffect, useState } from "react";
import { getChecks, getErrorMessage } from "../api/client";

export default function HistoryList() {
  const [checks, setChecks] = useState([]);
  const [level, setLevel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false; // ignore late responses if the filter changes quickly
    setLoading(true);
    getChecks(level)
      .then((data) => {
        if (!cancelled) {
          setChecks(data);
          setError("");
        }
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [level]);

  return (
    <div className="card">
      <div className="toolbar">
        <h2>Recent checks</h2>
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">All levels</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && checks.length === 0 && <p>No checks yet.</p>}

      <ul className="list">
        {checks.map((c) => (
          <li key={c._id}>
            <div>
              <strong>{c.companyName}</strong>
              <br />
              <small>
                {c.senderEmail} · {new Date(c.createdAt).toLocaleString()}
              </small>
            </div>
            <span className={`badge ${c.riskLevel.toLowerCase()}`}>
              {c.riskScore} · {c.riskLevel}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
