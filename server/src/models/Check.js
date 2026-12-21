const mongoose = require("mongoose");

const flagSchema = new mongoose.Schema(
  { id: String, label: String, reason: String, weight: Number },
  { _id: false },
);

const checkSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name is too long"],
    },
    senderEmail: {
      type: String,
      required: [true, "Sender email is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    stipend: {
      type: Number,
      min: [0, "Stipend cannot be negative"],
      default: 0,
      cast: "Stipend must be a number",
    },
    offerText: {
      type: String,
      required: [true, "Offer text is required"],
      trim: true,
      minlength: [30, "Paste at least 30 characters of the offer message"],
      maxlength: [5000, "Offer text is too long (max 5000 characters)"],
    },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true,
    },
        senderType: { type: String },
    flags: [flagSchema],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Check", checkSchema);
