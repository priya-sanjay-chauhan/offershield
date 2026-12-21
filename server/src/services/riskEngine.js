// Pure function: offer details in -> risk score + red flags out.
// No database, network or Express here, so it is easy to unit test.

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.in",
  "outlook.com",
  "hotmail.com",
  "rediffmail.com",
  "protonmail.com",
  "proton.me",
  "icloud.com",
]);

// Applicant-tracking systems and job portals that send email on behalf of companies
const HIRING_PLATFORMS = [
  "myworkday.com",
  "greenhouse.io",
  "lever.co",
  "smartrecruiters.com",
  "icims.com",
  "successfactors.com",
  "naukri.com",
  "linkedin.com",
  "internshala.com",
  "workindia.info",
  "foundit.in",
  "indeed.com",
  "instahyre.com",
  "unstop.com",
  "hirist.tech",
];

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "online",
  "site",
  "club",
  "buzz",
  "icu",
  "live",
  "shop",
]);

// Words too common in company names to prove a domain belongs to that company
const GENERIC_WORDS = new Set([
  "pvt",
  "ltd",
  "private",
  "limited",
  "llp",
  "inc",
  "the",
  "and",
  "company",
  "group",
  "technologies",
  "technology",
  "tech",
  "solutions",
  "services",
  "india",
  "global",
  "software",
  "systems",
]);

function getDomain(email = "") {
  const parts = String(email).toLowerCase().trim().split("@");
  return parts.length === 2 && parts[1].includes(".") ? parts[1] : "";
}

// Reports are grouped by company domain (e.g. "fakejobs.in").
// For free providers we use the full email, otherwise one report
// against "gmail.com" would flag every Gmail user.
function getReportKey(email = "") {
  const domain = getDomain(email);
  if (!domain) return "";
  return FREE_EMAIL_DOMAINS.has(domain)
    ? String(email).toLowerCase().trim()
    : domain;
}

function isHiringPlatform(domain) {
  return HIRING_PLATFORMS.some((p) => domain === p || domain.endsWith(`.${p}`));
}

function getSenderType(domain) {
  if (!domain) return "Unknown";
  if (FREE_EMAIL_DOMAINS.has(domain)) return "Personal email";
  if (isHiringPlatform(domain)) return "Hiring platform";
  return "Company domain";
}

// "Acme Technologies" + "acmetech.in" -> true ("acme" is in the domain)
function domainMatchesCompany(domain, companyName = "") {
  const words = String(companyName)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !GENERIC_WORDS.has(w));
  if (words.length === 0) return true; // nothing specific to compare
  const compactDomain = domain.replace(/[^a-z0-9]/g, "");
  return words.some((w) => compactDomain.includes(w));
}

const matchesAny = (text, patterns) => patterns.some((p) => p.test(text));

const RULES = [
  {
    id: "PAYMENT_REQUEST",
    weight: 40,
    label: "Asks you to pay money",
    reason:
      "Genuine employers never charge candidates a registration, training or security fee.",
    test: ({ text }) =>
      matchesAny(text, [
        /(registration|training|security|joining|processing|onboarding|kit)\s*(fee|fees|charge|charges|deposit|amount)/i,
        /(pay|deposit|transfer)\s*(of\s*)?(rs\.?|₹|inr)\s*\d+/i,
        /refundable/i,
      ]),
  },
  {
    id: "FREE_EMAIL",
    weight: 20,
    label: "Sent from a free email address",
    reason:
      "Companies usually hire from their own domain (e.g. hr@company.com), not Gmail or Yahoo.",
    test: ({ senderType }) => senderType === "Personal email",
  },
  {
    id: "NO_MAIL_SERVER",
    weight: 25,
    label: "Sender's domain has no mail server",
    reason:
      "A DNS check found no MX records, so this domain cannot receive email. Real companies always have one.",
    test: ({ domainHasMx }) => domainHasMx === false,
  },
  {
    id: "DOMAIN_MISMATCH",
    weight: 15,
    label: "Sender's domain doesn't match the company name",
    reason:
      "Offers usually come from the company's own domain or a known hiring platform.",
    test: ({ senderType, domain, companyName }) =>
      senderType === "Company domain" &&
      !domainMatchesCompany(domain, companyName),
  },
  {
    id: "SUSPICIOUS_TLD",
    weight: 10,
    label: "Unusual domain ending (e.g. .xyz, .online)",
    reason:
      "Cheap domain endings are often used for short-lived scam websites.",
    test: ({ domain }) => SUSPICIOUS_TLDS.has(domain.split(".").pop()),
  },
  {
    id: "URGENCY",
    weight: 15,
    label: "Pressure to act fast",
    reason: "Scammers create urgency so you pay before checking.",
    test: ({ text }) =>
      /within\s*\d+\s*hours|immediately|urgent|today only|limited seats|last date (is )?today/i.test(
        text,
      ),
  },
  {
    id: "NO_INTERVIEW",
    weight: 15,
    label: "Selected without an interview",
    reason: "Real offers follow some assessment or interview.",
    test: ({ text }) =>
      /without (an |any )?interview|no interview (is )?required|direct selection/i.test(
        text,
      ),
  },
  {
    id: "SENSITIVE_DOCS",
    weight: 15,
    label: "Asks for sensitive details early",
    reason:
      "Aadhaar, PAN, bank details or OTPs should not be shared before a verified offer.",
    test: ({ text }) =>
      /aadhaar|aadhar|pan card|bank (account )?details|\botp\b/i.test(text),
  },
  {
    id: "CHAT_APP_ONLY",
    weight: 10,
    label: "Moves the conversation to WhatsApp/Telegram",
    reason: "Recruiters rarely run the whole hiring process over chat apps.",
    test: ({ text }) => /whatsapp|telegram/i.test(text),
  },
  {
    id: "UNREALISTIC_STIPEND",
    weight: 10,
    label: "Unrealistically high stipend",
    reason:
      "A stipend above ₹1,00,000/month for an intern is unusual and often bait.",
    test: ({ stipend }) => stipend > 100000,
  },
];

function getRiskLevel(score) {
  if (score >= 60) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function analyzeOffer({
  companyName = "",
  offerText = "",
  senderEmail = "",
  stipend = 0,
  reportCount = 0,
  domainHasMx = null,
} = {}) {
  const domain = getDomain(senderEmail);
  const senderType = getSenderType(domain);
  const input = {
    text: String(offerText),
    domain,
    senderType,
    companyName,
    domainHasMx,
    stipend: Number(stipend) || 0,
  };

  const flags = RULES.filter((rule) => rule.test(input)).map(
    ({ id, label, reason, weight }) => ({ id, label, reason, weight }),
  );

  if (reportCount > 0) {
    flags.push({
      id: "COMMUNITY_REPORTS",
      label: `Reported by ${reportCount} student(s)`,
      reason: "Other students have reported this sender as a scam.",
      weight: Math.min(15 * reportCount, 30),
    });
  }

  const riskScore = Math.min(
    100,
    flags.reduce((sum, f) => sum + f.weight, 0),
  );
  return { riskScore, riskLevel: getRiskLevel(riskScore), senderType, flags };
}

module.exports = {
  analyzeOffer,
  getDomain,
  getReportKey,
  getSenderType,
  domainMatchesCompany,
  getRiskLevel,
  RULES,
};
