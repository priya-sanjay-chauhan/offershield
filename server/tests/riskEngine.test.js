const { analyzeOffer, getReportKey } = require("../src/services/riskEngine");

const SCAM_TEXT =
  "Congratulations! You have been selected without interview for Web Developer Intern. " +
  "Pay a refundable registration fee of Rs 1999 within 24 hours. Contact us on WhatsApp.";

const GENUINE_TEXT =
  "Thank you for interviewing with us. We are pleased to offer you the Software Intern role " +
  "with a stipend of 25000 per month. Please find the offer letter attached.";

describe("analyzeOffer", () => {
  test("classic scam offer is High risk with payment flag", () => {
    const r = analyzeOffer({
      offerText: SCAM_TEXT,
      senderEmail: "hr.jobs@gmail.com",
      stipend: 15000,
    });
    expect(r.riskLevel).toBe("High");
    expect(r.flags.map((f) => f.id)).toContain("PAYMENT_REQUEST");
  });

  test("genuine offer from company domain is Low risk with no flags", () => {
    const r = analyzeOffer({
      offerText: GENUINE_TEXT,
      senderEmail: "careers@acmetech.in",
      stipend: 25000,
    });
    expect(r.riskScore).toBe(0);
    expect(r.riskLevel).toBe("Low");
  });

  test("free email domain alone is flagged but stays Low", () => {
    const r = analyzeOffer({
      offerText: GENUINE_TEXT,
      senderEmail: "someone@gmail.com",
    });
    expect(r.flags.map((f) => f.id)).toEqual(["FREE_EMAIL"]);
    expect(r.riskLevel).toBe("Low");
  });

  test("score never exceeds 100", () => {
    const r = analyzeOffer({
      offerText: SCAM_TEXT + " Share your Aadhaar and OTP.",
      senderEmail: "x@gmail.com",
      stipend: 500000,
      reportCount: 5,
    });
    expect(r.riskScore).toBe(100);
  });

  test("community reports add risk (capped at 30)", () => {
    const r = analyzeOffer({
      offerText: GENUINE_TEXT,
      senderEmail: "hr@fakejobs.in",
      reportCount: 4,
    });
    expect(r.riskScore).toBe(30);
    expect(r.riskLevel).toBe("Medium");
  });

  test("unrealistic stipend is flagged", () => {
    const r = analyzeOffer({
      offerText: GENUINE_TEXT,
      senderEmail: "hr@acmetech.in",
      stipend: 200000,
    });
    expect(r.flags.map((f) => f.id)).toContain("UNREALISTIC_STIPEND");
  });
});

describe("getReportKey", () => {
  test("uses domain for company emails", () => {
    expect(getReportKey("HR@FakeJobs.in")).toBe("fakejobs.in");
  });
  test("uses full email for free providers", () => {
    expect(getReportKey("scammer@gmail.com")).toBe("scammer@gmail.com");
  });
  test("returns empty string for invalid email", () => {
    expect(getReportKey("not-an-email")).toBe("");
  });
});

describe("sender checks", () => {
  test("domain with no mail server is flagged", () => {
    const r = analyzeOffer({
      offerText: GENUINE_TEXT,
      senderEmail: "hr@fakecareers123.in",
      domainHasMx: false,
    });
    expect(r.flags.map((f) => f.id)).toContain("NO_MAIL_SERVER");
  });

  test("company name not in sender domain is flagged", () => {
    const r = analyzeOffer({
      companyName: "Google",
      offerText: GENUINE_TEXT,
      senderEmail: "hr@jobs-hiring.in",
    });
    expect(r.flags.map((f) => f.id)).toContain("DOMAIN_MISMATCH");
  });

  test("matching company domain with mail server stays at 0", () => {
    const r = analyzeOffer({
      companyName: "Acme Technologies",
      offerText: GENUINE_TEXT,
      senderEmail: "careers@acmetech.in",
      domainHasMx: true,
    });
    expect(r.senderType).toBe("Company domain");
    expect(r.riskScore).toBe(0);
  });

  test("known hiring platform is not treated as a mismatch", () => {
    const r = analyzeOffer({
      companyName: "Visa",
      offerText: GENUINE_TEXT,
      senderEmail: "visa@myworkday.com",
    });
    expect(r.senderType).toBe("Hiring platform");
    expect(r.riskScore).toBe(0);
  });

  test("suspicious domain ending is flagged", () => {
    const r = analyzeOffer({
      companyName: "Infosys",
      offerText: GENUINE_TEXT,
      senderEmail: "hr@infosys-careers.xyz",
    });
    expect(r.flags.map((f) => f.id)).toContain("SUSPICIOUS_TLD");
  });
});
