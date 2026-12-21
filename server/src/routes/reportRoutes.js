const express = require("express");
const { createReport, getReports } = require("../controllers/reportController");

const router = express.Router();
router.route("/").post(createReport).get(getReports);

module.exports = router;
