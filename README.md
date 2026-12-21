# 🛡️ OfferShield – Fake Internship & Job Offer Checker

OfferShield helps students check whether an internship or job offer looks like a scam **before** they pay money or share documents. Paste the offer message, enter the sender's email, and get a **risk score (0–100)** with a clear explanation of every red flag. Students can also **report scam senders**, and those reports automatically raise the risk for future checks.

## The problem

Freshers in India regularly receive fake offers asking for a "registration fee", sent from Gmail addresses, pushing them to WhatsApp, or demanding Aadhaar/PAN details. Many lose money because there is no quick way to sanity-check an offer. OfferShield turns the common warning signs into an instant, explainable check.

## Features

- **Offer risk check** – risk score, risk level (Low / Medium / High) and an explanation for each flag
- **Sender verification**
  - Sender type: Personal email / Hiring platform (Workday, Naukri, LinkedIn…) / Company domain
  - **Live DNS MX lookup** – flags domains that cannot receive email
  - Domain vs company-name mismatch (e.g. a "Google" offer from `jobs-hiring.in`)
  - Suspicious domain endings (`.xyz`, `.online`, …)
- **Content checks** – fee requests, urgency, "selected without interview", Aadhaar/PAN/OTP requests, WhatsApp/Telegram-only contact, unrealistic stipend
- **Community reports** – report a scam sender; future checks for that sender get extra risk
- **History** – recent checks with a risk-level filter
- **Validation & error handling** on both client and server

## Tech stack

| Layer    | Technology                  |
| -------- | --------------------------- |
| Frontend | React (Vite), Axios         |
| Backend  | Node.js, Express 5          |
| Database | MongoDB Atlas with Mongoose |
| Testing  | Jest                        |
| AI tool  | CodeZero VS Code extension  |

## Architecture

```
React (Vite) ──axios──▶ Express API ──▶ Controllers ──▶ Risk Engine (pure function)
                                            │
                                            ├──▶ DNS check (MX lookup)
                                            └──▶ MongoDB (checks, reports)
```

```
offershield/
├── client/                 # React frontend
│   └── src/
│       ├── api/client.js   # all API calls + error-message helper
│       └── components/     # CheckForm, ResultCard, HistoryList, ReportForm
└── server/                 # Express backend
    ├── src/
    │   ├── config/db.js
    │   ├── models/         # Check, Report (Mongoose schemas + validation)
    │   ├── services/       # riskEngine.js (scoring), dnsCheck.js (MX lookup)
    │   ├── controllers/    # request handling
    │   ├── routes/
    │   ├── middleware/     # central error handler + 404
    │   ├── app.js
    │   └── server.js
    └── tests/              # Jest unit tests for the risk engine
```

**Key design decisions**

- The risk engine is a **pure function** (no DB or network), so every rule is unit-tested.
- The DNS lookup lives in its own service and returns `true / false / null`. A DNS failure returns `null`, so a network problem **never** penalises a genuine sender.
- The DB lookup and DNS lookup run **in parallel** (`Promise.all`).
- Two collections: **checks** (every analysed offer, used for History) and **reports** (student-confirmed scam senders, used to raise risk on future checks).
- Reports are grouped by **company domain**, but for free providers (Gmail etc.) by the **full email**. Otherwise one report would flag every Gmail user.

## How scoring works

Each offer starts at 0. Each red flag adds points (capped at 100):

| Red flag                                                               | Points                 |
| ---------------------------------------------------------------------- | ---------------------- |
| Asks for money (registration/training/security fee)                    | 40                     |
| Sender domain has no mail server (DNS MX)                              | 25                     |
| Free email provider (Gmail, Yahoo…)                                    | 20                     |
| Urgency / no interview / sensitive documents / domain–company mismatch | 15 each                |
| WhatsApp/Telegram / suspicious domain ending / stipend > ₹1,00,000     | 10 each                |
| Reported by students                                                   | 15 per report (max 30) |

**0–29 Low · 30–59 Medium · 60+ High**

No single soft signal (e.g. a request for documents) makes an offer High risk on its own; it's the combination of signs that raises the score.

## API

| Method | Endpoint                     | Description                                                             |
| ------ | ---------------------------- | ----------------------------------------------------------------------- |
| GET    | `/api/health`                | Health check                                                            |
| POST   | `/api/checks`                | Analyse an offer (`companyName`, `senderEmail`, `stipend`, `offerText`) |
| GET    | `/api/checks?riskLevel=High` | Recent checks, optional filter                                          |
| POST   | `/api/reports`               | Report a scam sender (`senderEmail`, `companyName`, `reason`)           |
| GET    | `/api/reports?email=`        | Reports, optionally for one sender                                      |

Invalid input returns **400** with readable messages, for example:

```json
{
  "message": "Validation failed",
  "errors": [
    "Company name is required",
    "Enter a valid email address",
    "Paste at least 30 characters of the offer message"
  ]
}
```

## Setup & installation

**Prerequisites:** Node.js 18+, and a MongoDB Atlas cluster (free tier) or local MongoDB.

```bash
git clone https://github.com/priya-sanjay-chauhan/offershield.git
cd offershield

# Backend
cd server
npm install
cp .env.example .env      # then put your MongoDB connection string in .env

# Frontend
cd ../client
npm install
cp .env.example .env
```

`server/.env`

```
MONGO_URI=your_mongodb_connection_string
PORT=5001
CLIENT_URL=http://localhost:5173
```

> Port 5001 is used because macOS reserves port 5000 for AirPlay Receiver.

## Running the application

```bash
# Terminal 1 – backend
cd server
npm run dev        # http://localhost:5001

# Terminal 2 – frontend
cd client
npm run dev        # http://localhost:5173

# Tests
cd server
npm test
```

## Screenshots

**Genuine offer – Low risk**
![Low risk](screenshots/app-check-low.png)

**Suspicious offer – Medium risk**
![Medium risk](screenshots/app-check-medium.png)

**Fake domain + fee request – High risk**
![Sender check](screenshots/app-sender-check.png)

**Classic scam – 100 / High**
![High risk](screenshots/app-check-high.png)

**Report a scam**
![Report](screenshots/app-report.png)

**History with filter**
![History](screenshots/app-history.png)

**All 14 unit tests passing**
![Tests](screenshots/test-passing.png)

## Testing

- **Unit tests (Jest):** 14 tests covering every rule, score capping, risk levels, report grouping and sender checks.
- **API testing (curl):** a scam offer returned `riskScore 100, High`; invalid input returned `400 Validation failed` with all messages.
- **Manual end-to-end testing:** tested Low, Medium and High cases, plus real genuine emails (a Workday rejection email and a job-portal message). Both genuine emails correctly scored 0 / Low, and Workday was identified as a hiring platform.
- **Bugs found and fixed during development:**
  - Reporting a Gmail scammer would have flagged _every_ Gmail user → reports for free providers are keyed by full email.
  - The AI-generated DNS check returned `true` without checking for MX records and never cleared its timer → fixed (see the CodeZero log).

## AI development experience – CodeZero

I used the CodeZero VS Code extension (OpenRouter, free model) in "asks first" mode, so I reviewed every command and file change before allowing it. I approved only read-only commands for reviews, and limited file writes to the specific file I asked for.

**Tasks where I used CodeZero** (full details in [CODEZERO_LOG.md](CODEZERO_LOG.md)):

1. **Understanding the application structure** – it reviewed my server layers and confirmed the risk logic belongs in a service. I rejected its suggestion of a `catchAsync` wrapper because Express 5 already forwards async errors.
2. **Reviewing API validation & error handling** – it confirmed that missing or invalid input returns 400. I verified this with curl and corrected one inaccuracy (it said `stipend` was required; it is optional with a default of 0).
3. **Building the DNS mail-server check** – CodeZero generated `dnsCheck.js`. I found and fixed two issues (no MX-list check, timer never cleared) and rejected a follow-up rewrite that was over-complex.
4. **Reviewing this README** – checked that the setup instructions were complete for a new user.

**What I learned:** CodeZero was fast for exploring and drafting, but its output needed review; twice it was slightly wrong. Treating it as a reviewer and drafter rather than an authority, and verifying with tests and curl, was the right approach.

## Known limitations

- Rule-based keyword matching can miss scams that avoid common phrases, and can flag genuine offers that use urgent wording.
- It cannot prove a sender actually works for the company, or detect spoofed emails (no SPF/DKIM header analysis, because users paste text rather than raw emails).
- The hiring-platform list covers only well-known portals.
- Community reports are not verified or moderated, and there is no user authentication.
- It does not detect unsolicited "you're shortlisted" messages for jobs the user never applied to.

## Future scope

- Email header (SPF/DKIM) analysis via `.eml` upload, and domain-age lookup
- Upload an offer-letter PDF and extract its text automatically
- An ML model trained on labelled scam reports once enough data is collected
- User accounts and report moderation
- A browser extension or Gmail add-on for one-click checks
