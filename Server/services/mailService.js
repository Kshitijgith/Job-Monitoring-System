// services/mailService.js - created
const imaps = require("imap-simple");
const Job = require("../models/Job");
const EmailLog = require("../models/EmailLog");
const { triggerCall } = require("./alertService");  

const config = {
  imap: {
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASS,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    tlsOptions: { rejectUnauthorized: false }
  }
};

// 🧠 Analyze Email (CORE LOGIC)
function analyzeEmail(subject, body) {
  subject = subject.toLowerCase();
  body = body.toLowerCase();

  // ❌ Hard failure
  if (
    subject.includes("failed") ||
    body.includes("failed") ||
    body.includes("not_started")
  ) {
    return "FAILED";
  }

  // ⚠️ Warning / Delay
  if (
    subject.includes("warning") ||
    body.includes("taking more than expected")
  ) {
    return "WARNING";
  }

  // ✅ Success with validation
  if (subject.includes("success")) {
    // MV stale check
    const staleMatches = body.match(/stale:\s*(\d+)/g);

    if (staleMatches) {
      const hasStale = staleMatches.some(item => {
        const value = parseInt(item.split(":")[1]);
        return value > 0;
      });

      if (hasStale) return "PARTIAL_FAILURE";
    }

    return "SUCCESS";
  }

  return "IGNORE";
}

// 🚀 Main Function
async function checkEmails() {
  let connection;

  try {
    connection = await imaps.connect(config);
    await connection.openBox("INBOX");

    const messages = await connection.search(["UNSEEN"], {
      bodies: ["HEADER", "TEXT"],
      struct: true
    });

    const jobs = await Job.find();

    for (const msg of messages) {
      const headerPart = msg.parts.find(p => p.which === "HEADER");
      const bodyPart = msg.parts.find(p => p.which === "TEXT");

      const header = headerPart ? headerPart.body : {};
      const body = bodyPart && bodyPart.body ? bodyPart.body : "";

      const subject = header.subject?.[0] || "(no subject)";
      const from = header.from?.[0] || "(unknown)";

      // 🔍 Match Job
      let matchedJob = null;

      for (const job of jobs) {
        if (
          from.toLowerCase().includes(job.fromEmail.toLowerCase()) &&
          subject.toLowerCase().includes(job.subjectContains.toLowerCase())
        ) {
          matchedJob = job;
          break;
        }
      }

      if (matchedJob) {
        const status = analyzeEmail(subject, body);

        // 🕒 Update job
        matchedJob.lastReceived = new Date();
        matchedJob.lastStatus = status;
        matchedJob.alertSent = false;

        await matchedJob.save();

        // 📝 Log email
        await EmailLog.create({
          subject,
          from,
          receivedAt: new Date(),
          status,
          jobId: matchedJob._id
        });

        // 📢 Logs (for testing)
        if (status === "FAILED") {
          matchedJob.lastStatus = "FAILED";
            matchedJob.alertSent = true;
             console.log(`🚨 ALERT: ${matchedJob.jobName} is delayed/missing`);
              await triggerCall(8485828735, matchedJob.jobName);
                await matchedJob.save();
          console.log("🚨 CRITICAL FAILURE:", matchedJob.jobName);
        } 
        
        else if (status === "WARNING") {
          console.log("⚠️ WARNING:", matchedJob.jobName);
        } else if (status === "PARTIAL_FAILURE") {
          console.log("⚠️ PARTIAL ISSUE (Stale data):", matchedJob.jobName);
        } else if (status === "SUCCESS") {
          console.log("✅ SUCCESS:", matchedJob.jobName);
        } else {
          console.log("ℹ️ IGNORED:", subject);
        }

      

      } else {
        console.log("⚠️ Unmatched Email:", subject);
      }

      // ✅ Mark as seen
      try {
        const uid = msg.attributes?.uid;
        if (uid) {
          await connection.addFlags(uid, "\\Seen");
        }
      } catch (err) {
        console.warn("Failed to mark seen:", err.message);
      }
    }

  } catch (err) {
    console.error("Error checking emails:", err.message);
  } finally {
    if (connection && connection.end) {
      try {
        connection.end();
      } catch (e) {}
    }
  }
}

// 🚀 Bulk mark all as seen (utility)
async function markAllAsSeen() {
  const connection = await imaps.connect(config);
  await connection.openBox("INBOX");

  const messages = await connection.search(["ALL"], {
    bodies: ["HEADER"],
    struct: true
  });

  const uids = messages.map(msg => msg.attributes.uid);

  if (uids.length > 0) {
    await connection.addFlags(uids, "\\Seen");
  }

  console.log("✅ All emails marked as seen");
  connection.end();
}

module.exports = { checkEmails, markAllAsSeen };
 
