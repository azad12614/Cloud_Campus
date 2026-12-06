import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./auth/AuthProvider.jsx";
import { API_URL } from "./config.js";

function App() {
  // Wake the API server (it sleeps on the free host).
  useEffect(() => {
    fetch(`${API_URL}/`);
  }, []);

  return (
    <AuthProvider>
      <div className="App">
        <Outlet />
      </div>
    </AuthProvider>
  );
}

export default App;
