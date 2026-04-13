const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  companyName: String,

  jobName: String,
  fromEmail: String,
  subjectContains: String,
  expectedTime: String,
  bufferMinutes: Number,
  alertPhone: String,

  // 🕒 Tracking
  lastReceived: Date,
  lastStatus: {
    type: String,
    enum: ["SUCCESS", "FAILED", "WARNING", "PARTIAL_FAILURE", "MISSING", "DELAYED"],
    default: "MISSING"
  },

  alertSent: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);