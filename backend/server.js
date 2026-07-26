const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// This is a fake database for now — one test user
const users = [
  {
    id: 1,
    email: "test@openjio.com",
    // This is the hashed version of the password: "password123"
    password: "$2b$10$KhsFoZRYBfSMN3GviuN9JuDWHwS8IGOd2dj69.W3Sy77eFBihkZhS",
  },
];

const SECRET = "openjio-secret-key"; // keep this private in real apps

// Login endpoint — your frontend will call this
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  // Find the user by email
  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // Check the password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // Create a token (like a login pass)
  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, {
    expiresIn: "1h",
  });

  res.json({ token });
});

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});