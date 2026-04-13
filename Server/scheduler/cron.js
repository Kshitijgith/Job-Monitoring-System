// scheduler/cron.js - created
const cron = require("node-cron");
const { checkEmails } = require("../services/mailService");
const Job = require("../models/Job");
const { checkMissingJobs } = require("../services/alertService");
cron.schedule("* * * * *", async () => {
  console.log("Checking emails...");
  await checkEmails();
});

cron.schedule("* * * * *", async () => {
  console.log("Checking missing jobs...");
  await checkMissingJobs();
});

