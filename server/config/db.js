const { Pool } = require("pg");
require("dotenv").config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in environment variables");
}

const dbUrl = new URL(process.env.DATABASE_URL);

console.log("Database host:", dbUrl.hostname);

if (dbUrl.hostname === "localhost" || dbUrl.hostname === "127.0.0.1") {
  throw new Error("Local database URL detected. Use your Neon URL.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("PostgreSQL connected successfully");
});

pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err.message);
});

module.exports = pool;