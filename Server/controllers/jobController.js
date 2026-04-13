// controllers/jobController.js - created
const Job = require("../models/Job");

exports.createJob = async (req, res) => {
  const job = await Job.create(req.body);
  res.json(job);
};

exports.getJobs = async (req, res) => {
  const jobs = await Job.find();
  res.json(jobs);
};