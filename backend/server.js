// console.log("Starting backend server...");

require("dotenv").config();
const express = require("express");
console.log(typeof express);

const cors = require("cors");
const dbpool = require("./src/config/database");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(cors());

app.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    console.log("Received:", req.body); // for debugging

    const bcrypt = require("bcrypt");
    const hashedPassword = await bcrypt.hash(password, 10);

    const insertQuery = `
      INSERT INTO users (first_name, last_name, email, password)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email;
    `;

    const result = await dbpool.query(insertQuery, [
      firstName,
      lastName,
      email,
      hashedPassword,
    ]);

    res.json({
      success: true,
      message: "User registered successfully",
      user: result.rows[0],
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
dbpool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Database connected successfully!");
    console.log(" Server time:", res.rows[0].now);
  }
});
