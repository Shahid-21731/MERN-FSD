const express = require("express");
const cookieParser = require("cookie-parser");
const errorMiddleware = require("./middleware/errorMiddleware");
const app = express();

app.use(express.json());
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/requests", require("./routes/requestRoute"));
app.use("/api/users", require("./routes/userRoute"));
app.use(cookieParser());
app.get("/health", (req, res) => {
    res.json({ status: "OK", message: "Server is running" });
});
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/requests", require("./routes/requestRoute"));
app.use("/api/users", require("./routes/userRoute"));
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});
app.use(errorMiddleware);

module.exports = app;
