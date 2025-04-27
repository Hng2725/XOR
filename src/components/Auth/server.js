const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Kết nối MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "2005",
  database: "auth_demo",
});

db.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL");
});

// Đăng ký
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;
  const hash = bcrypt.hashSync(password, 8);

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hash],
    (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "User already exists or error occurred",
        });
      }
      res.json({ success: true });
    }
  );
});

// Đăng nhập
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    (err, results) => {
      if (err || results.length === 0) return res.json({ success: false });

      const user = results[0];
      const isMatch = bcrypt.compareSync(password, user.password);

      if (isMatch) {
        res.json({ success: true });
      } else {
        res.json({ success: false });
      }
    }
  );
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
