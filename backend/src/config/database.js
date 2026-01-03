const { Pool } = require("pg"); //constructor capital P

const dbpool = new Pool({
  host: "localhost",
  database: "demo_db",
  user: "postgres",
  password: "Meow1234",
  port: 5432,
  max: 20,
});

dbpool.on("connect", () => {
  console.log("Connected to postgreSQL database!");
});

dbpool.on("error", (err) => {
  console.error("DB connection error occurred:", err);
  process.exit(-1);
});

module.exports = dbpool;
