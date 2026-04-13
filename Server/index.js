require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const jobRoutes = require("./routes/jobRoutes");

const app = express();

app.use(express.json());

connectDB();

app.use("/api/jobs", jobRoutes);

require("./scheduler/cron");

 const PORT = process.env.PORT || 3000;
 app.listen(PORT, () => {
   console.log(`Server running on port ${PORT}`);
});
