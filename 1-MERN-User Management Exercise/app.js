const express = require("express");
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({ message: "API is running" });
});

app.get("/health", (req, res) => {
    res.status(200).send("Server is up and running healthy");
});

module.exports = app;
