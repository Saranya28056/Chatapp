import { useState } from "react";
import Login from "./components/login";
import Register from "./components/register";
import Chat from "./components/chat";
import "./App.css";
function App() {
  const [page, setPage] = useState("login");
  const [currentUser, setCurrentUser] = useState(null); // store full user object

  return (
    <div>
      {page === "login" && (
        <Login
          setPage={setPage}
          setCurrentUser={setCurrentUser} // store user object
        />
      )}
      {page === "register" && <Register setPage={setPage} />}
      {page === "chat" && currentUser && (
        <Chat
          currentUser={currentUser} // pass full user object
          onLogout={() => {
            setCurrentUser(null);
            setPage("login");
          }}
        />
      )}
    </div>
  );
}

export default App;
