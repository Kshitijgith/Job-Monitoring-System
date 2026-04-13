// services/alertService.js - created
const Job = require("../models/Job");
const twilio = require("twilio");


function getTodayExpectedDateTime(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const now = new Date();

  const expected = new Date();
  expected.setHours(hours, minutes, 0, 0);

  return expected;
}




const client = twilio(process.env.ACCOUNT_SID, process.env.AUTH_TOKEN);

async function triggerCall(phone, jobName) {
  try {
    const call = await client.calls.create({
      to: `+91${phone}`, // India code
      from: process.env.TWILIO_PHONE_NUMBER,
      twiml: `<Response>
                <Say voice="alice">
                  Alert. ${jobName} is missing or delayed. Please check immediately.
                </Say>
              </Response>`,
               machineDetection: "Disable"
    });

    console.log("📞 Call triggered:", call.sid);

  } catch (err) {
    console.error("Call failed:", err.message);
  }
}
async function checkMissingJobs() {
  const jobs = await Job.find();

  const now = new Date();
console.log("Checking jobs")
  for (const job of jobs) {
    const expectedTime = getTodayExpectedDateTime(job.expectedTime);
    // Add buffer
    const deadline = new Date(expectedTime.getTime() + job.bufferMinutes * 60000);

    // If already received today → skip
    if (job.lastReceived) {
      const last = new Date(job.lastReceived);

      const isToday =
        last.getDate() === now.getDate() &&
        last.getMonth() === now.getMonth() &&
        last.getFullYear() === now.getFullYear();

      if (isToday) continue;
    }
      console.log(job.jobName,deadline,now);
    // If current time passed deadline → mark delayed
    if (now > deadline&&job.alertSent==false) {
      job.lastStatus = "DELAYED";
      job.alertSent = true;
       console.log(`🚨 ALERT: ${job.jobName} is delayed/missing`);
        await triggerCall(8485828735, job.jobName);
          await job.save();

    

      // 👉 Trigger call/SMS here later
    }
  }
}

module.exports = { checkMissingJobs,triggerCall };