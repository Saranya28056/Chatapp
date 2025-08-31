import { useState } from "react";
import axios from "axios";

export default function Register({ setPage }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    if (!username || !password) {
      alert("Please enter both username and password");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/register", {
        username,
        password,
      });

      if (res.data.success) {
        alert("Registration successful! Please login.");
        setPage("login"); // redirect to login page
      } else {
        alert(res.data.message || "Registration failed!");
      }
    } catch (err) {
      console.error(err);
      alert("Cannot register. Try again!");
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      <input
        type="text"
        placeholder="Enter Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleRegister}>Register</button>
      <p onClick={() => setPage("login")}>Already have an account? Login</p>
    </div>
  );
}
