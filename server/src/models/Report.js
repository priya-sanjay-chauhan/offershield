const mongoose = require("mongoose");
const { getReportKey } = require("../services/riskEngine");

const reportSchema = new mongoose.Schema(
  {
    senderEmail: {
      type: String,
      required: [true, "Sender email is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: [100, "Company name is too long"],
    },
    reason: {
      type: String,
      required: [true, "Please describe why this is a scam"],
      trim: true,
      minlength: [10, "Reason must be at least 10 characters"],
      maxlength: [1000, "Reason is too long"],
    },
    reportKey: { type: String, index: true },
  },
  { timestamps: true },
);

// Compute the lookup key from the email before saving
reportSchema.pre("validate", function () {
  this.reportKey = getReportKey(this.senderEmail);
});

module.exports = mongoose.model("Report", reportSchema);
