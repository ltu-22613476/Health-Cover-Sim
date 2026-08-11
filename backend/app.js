const express = require("express");
const cors = require("cors");
const quotesRouter = require("./routes/quotes.js");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
	res.json({ status: "ok" });
});

app.use("/api/quotes", quotesRouter);

app.use((req, res) => {
	res.status(404).json({ errors: ["Not found."] });
});

// Catches malformed JSON bodies from express.json() and any other thrown errors.
app.use((err, req, res, next) => {
	console.error(err);
	res.status(400).json({ errors: ["Invalid request."] });
});

module.exports = app;
