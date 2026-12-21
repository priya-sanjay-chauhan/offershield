const express = require("express");
const { createCheck, getChecks } = require("../controllers/checkController");

const router = express.Router();
router.route("/").post(createCheck).get(getChecks);

module.exports = router;
