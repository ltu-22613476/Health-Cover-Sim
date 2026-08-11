const path = require("node:path");
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");

// ponytail: node:sqlite is a Node 22.5+ built-in, no native module to compile.
// Requires Node 22.5 or later.
const dbPath = process.env.DB_PATH || path.join(__dirname, "healthcoversim.db");
const db = new DatabaseSync(dbPath);

const initSql = fs.readFileSync(path.join(__dirname, "init.sql"), "utf8");
db.exec(initSql);

module.exports = db;
