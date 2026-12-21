export default function ResultCard({ check }) {
  const { riskScore, riskLevel, flags, companyName } = check;
  const level = riskLevel.toLowerCase();

  return (
    <div className={`card result ${level}`}>
      <h2>{companyName}</h2>
      <div className="score">
        <span className="score-number">{riskScore}</span>
        <span>/100</span>
        <span className={`badge ${level}`}>{riskLevel} risk</span>
      </div>

      {check.senderType && (
        <p>
          Sender type: <strong>{check.senderType}</strong>
        </p>
      )}

      {flags.length === 0 ? (
        <p>
          No red flags found. Still verify the company on its official website
          or LinkedIn.
        </p>
      ) : (
        <ul className="flags">
          {flags.map((f) => (
            <li key={f.id}>
              <strong>{f.label}</strong>
              <span className="weight">+{f.weight}</span>
              <p>{f.reason}</p>
            </li>
          ))}
        </ul>
      )}

      {riskLevel === "High" && (
        <p className="advice">
          Do not pay any money or share documents. Report this sender in the
          "Report scam" tab.
        </p>
      )}
    </div>
  );
}
