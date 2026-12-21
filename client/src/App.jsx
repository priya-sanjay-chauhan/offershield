import { useState } from "react";
import CheckForm from "./components/CheckForm";
import HistoryList from "./components/HistoryList";
import ReportForm from "./components/ReportForm";

const TABS = ["Check offer", "History", "Report scam"];

export default function App() {
  const [tab, setTab] = useState(TABS[0]);

  return (
    <div className="app">
      <header>
        <h1>🛡️ OfferShield</h1>
        <p>
          Check if an internship or job offer looks like a scam before you pay
          money or share documents.
        </p>
        <nav>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={t === tab ? "tab active" : "tab"}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {tab === "Check offer" && <CheckForm />}
        {tab === "History" && <HistoryList />}
        {tab === "Report scam" && <ReportForm />}
      </main>

      <footer>
        Rule-based guidance only. Always verify offers on the company's official
        website.
      </footer>
    </div>
  );
}
