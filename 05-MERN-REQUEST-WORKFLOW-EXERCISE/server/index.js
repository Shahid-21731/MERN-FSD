require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => res.status(200).json({ success: true, message: "Server is running" }));

app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/requests", require("./routes/requestRoute"));
app.use(notFound);
app.use(errorHandler);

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
