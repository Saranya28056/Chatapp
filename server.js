// server.js
const express = require("express");
const cors = require("cors");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});
const session = require("express-session");
const bodyParser = require("body-parser");
const db = require("./db"); // MySQL connection

app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST"],
  credentials: true
}));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "chatappsecret",
    resave: false,
    saveUninitialized: true,
  })
);

// REGISTER
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;
  const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
  db.query(sql, [username, password], (err, result) => {
    if (err) return res.json({ success: false, message: "Username taken or error" });
    return res.json({ success: true });
  });
});

// LOGIN
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  db.query(sql, [username, password], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Database error" });
    if (result.length > 0) {
      return res.json({ success: true, user: result[0] });
    } else {
      return res.json({ success: false, message: "Invalid credentials" });
    }
  });
});

// GET USERS (excluding current)
app.get("/api/users/:id", (req, res) => {
  const userId = req.params.id;
  const sql = "SELECT id, username FROM users WHERE id != ?";
  db.query(sql, [userId], (err, users) => {
    if (err) return res.status(500).json({ success: false, error: err });
    res.json(users);
  });
});

// GET MESSAGES BETWEEN TWO USERS
app.get("/api/messages/:userId/:otherId", (req, res) => {
  const { userId, otherId } = req.params;
  const sql = `
    SELECT * FROM messages 
    WHERE (sender_id = ? AND receiver_id = ?) 
       OR (sender_id = ? AND receiver_id = ?)
    ORDER BY created_at ASC
  `;
  db.query(sql, [userId, otherId, otherId, userId], (err, messages) => {
    if (err) return res.status(500).json({ success: false, error: err });
    res.json(messages);
  });
});

// SOCKET.IO
io.on("connection", (socket) => {
  console.log("✅ User connected");

  socket.on("join", (userId) => {
    socket.join(`user_${userId}`);
  });

  socket.on("private_message", ({ from, to, message }) => {
    const sql = "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)";
    db.query(sql, [from, to, message], (err, result) => {
      if (err) return console.error(err);
      const msgData = {
        id: result.insertId,
        sender_id: from,
        receiver_id: to,
        message,
        created_at: new Date()
      };
      io.to(`user_${to}`).emit("receive_message", msgData);
      io.to(`user_${from}`).emit("receive_message", msgData);
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected");
  });
});

// START SERVER
http.listen(5000, () => {
  console.log("🚀 Server running at http://localhost:5000");
});
