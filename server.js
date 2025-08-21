const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");
const db = require("./db"); // 👈 Make sure this points to your db.js

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "chatappsecret",
    resave: false,
    saveUninitialized: true,
  })
);

function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/login");
}

// ROUTES

app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/login", (req, res) => {
  res.render("login", { message: null });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM users WHERE username = ? AND password = ?";
  db.query(sql, [username, password], (err, result) => {
    if (err) {
      console.error(err);
      return res.render("login", { message: "Database error" });
    }

    if (result.length > 0) {
      req.session.user = result[0];
      res.redirect("/chat");
    } else {
      res.render("login", { message: "Invalid credentials" });
    }
  });
});

app.get("/register", (req, res) => {
  res.render("register", { message: null });
});

app.post("/register", (req, res) => {
  const { username, password } = req.body;

  const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
  db.query(sql, [username, password], (err, result) => {
    if (err) {
      console.error(err);
      return res.render("register", { message: "Username already taken or error" });
    }

    res.redirect("/login");
  });
});

app.get("/chat", isAuthenticated, (req, res) => {
  const userId = req.session.user.id;

  // Get other users
  const getUsers = "SELECT * FROM users WHERE id != ?";
  db.query(getUsers, [userId], (err, usersResult) => {
    if (err) {
      console.error(err);
      return res.send("Error loading users");
    }

    // Get messages
    const getMessages = `
      SELECT m.*, u1.username AS sender_name, u2.username AS receiver_name 
      FROM messages m 
      JOIN users u1 ON m.sender_id = u1.id 
      JOIN users u2 ON m.receiver_id = u2.id 
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY m.created_at ASC
    `;

    db.query(getMessages, [userId, userId], (err, messagesResult) => {
      if (err) {
        console.error(err);
        return res.send("Error loading messages");
      }

      res.render("chat", {
        user: req.session.user,
        users: usersResult,
        messages: messagesResult,
      });
    });
  });
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login");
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
      if (err) return console.error("Message error:", err);

      io.to(`user_${to}`).emit("receive_message", { from, message });
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected");
  });
});

// START SERVER
http.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
