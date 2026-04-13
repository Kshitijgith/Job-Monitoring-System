// utils/timeUtils.js - created
function getTodayTime(timeStr) {
  const [hour, minute] = timeStr.split(":");
  const date = new Date();

  date.setHours(hour);
  date.setMinutes(minute);
  date.setSeconds(0);

  return date;
}

function getDeadline(job) {
  const expected = getTodayTime(job.expectedTime);
  return new Date(expected.getTime() + job.bufferMinutes * 60000);
}

module.exports = { getTodayTime, getDeadline };