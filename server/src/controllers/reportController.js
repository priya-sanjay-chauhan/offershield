const Report = require("../models/Report");
const { getReportKey } = require("../services/riskEngine");

// POST /api/reports
exports.createReport = async (req, res) => {
  const { senderEmail, companyName, reason } = req.body ?? {};
  const report = await Report.create({ senderEmail, companyName, reason });
  res.status(201).json(report);
};

// GET /api/reports?email=hr@fakejobs.in
exports.getReports = async (req, res) => {
  const { email } = req.query;
  const filter = {};

  if (email) {
    const key = getReportKey(email);
    if (!key)
      return res.status(400).json({ message: "Enter a valid email address" });
    filter.reportKey = key;
  }

  const reports = await Report.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json({ count: reports.length, reports });
};
