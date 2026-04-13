// models/EmailLog.js - created
const mongoose = require("mongoose");

const emailLogSchema = new mongoose.Schema({
  subject: String,
  from: String,
  receivedAt: Date,
  status: String,
  jobId: mongoose.Schema.Types.ObjectId
}, { timestamps: true });

module.exports = mongoose.model("EmailLog", emailLogSchema);