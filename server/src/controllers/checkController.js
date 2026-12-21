const Check = require("../models/Check");
const Report = require("../models/Report");
const { analyzeOffer, getReportKey } = require("../services/riskEngine");

const RISK_LEVELS = ["Low", "Medium", "High"];

// POST /api/checks
exports.createCheck = async (req, res) => {
  const { companyName, senderEmail, stipend, offerText } = req.body ?? {};

  const key = getReportKey(senderEmail);
  const reportCount = key ? await Report.countDocuments({ reportKey: key }) : 0;

  const result = analyzeOffer({ offerText, senderEmail, stipend, reportCount });
  const check = await Check.create({
    companyName,
    senderEmail,
    stipend,
    offerText,
    ...result,
  });

  res.status(201).json(check);
};

// GET /api/checks?riskLevel=High
exports.getChecks = async (req, res) => {
  const { riskLevel } = req.query;
  const filter = {};

  if (riskLevel) {
    if (!RISK_LEVELS.includes(riskLevel)) {
      return res
        .status(400)
        .json({ message: "riskLevel must be Low, Medium or High" });
    }
    filter.riskLevel = riskLevel;
  }

  const checks = await Check.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json(checks);
};
