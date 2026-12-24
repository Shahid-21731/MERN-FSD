require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const userRoute = require("./routes/userRoute");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.status(200).json({ status: "OK", message: "Server is running" }));

app.use("/api/users", userRoute);

app.use(notFound); // unknown routes -> JSON 404
app.use(errorHandler); // after all routes

const start = async () => {
  try {
    await connectDB();
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (err) {
    console.error("Failed to start:", err.message);
    process.exit(1);
  }
};

if (require.main === module) start();

module.exports = app;
