import { useState, useEffect, useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate
} from "react-router-dom";
import jwt_decode from "jwt-decode";
import Login from "./Login";
import Signup from "./Signup";
import Dashboard from "./Dashboard";
import { ThemeContext, ThemeProvider } from "./ThemeContext";

export default function AppWrapper() {
  return (
    <ThemeProvider>
      <App />
    </ThemeProvider>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const { theme, setTheme } = useContext(ThemeContext);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && !user) {
      try {
        const decoded = jwt_decode(token);
        const now = Date.now() / 1000;
        if (decoded.exp < now) throw new Error("Token expired");
        const userData = { ...decoded, id: decoded._id };
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      } catch (err) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      }
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("goalPath");

    setUser(null);
  };

  const handleLogin = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const handleImageClick = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <Router>
      <div
        className={`min-h-screen ${
          theme === "light" ? "bg-gray-100" : "bg-gray-900"
        } transition-colors duration-300`}
      >
        {/* Header */}
        <header
  className={`w-full font-[Arial] ${
    theme === "light" ? "bg-white" : "bg-gray-900"
  } shadow-md py-3 px-4 flex items-center justify-between transition-colors duration-150`}
>
 {/* Left Spacer with Text */}
 <div className="w-1/3 flex items-center">
  <a
    href="https://www.linkedin.com/in/akashsr04/"
    target="_blank"
    rel="noopener noreferrer"
    className={`${theme === 'light' ? 'text-black' : 'text-white'} hover:underline cursor-pointer font-extrabold md:text-[10px] ml-1 text-[8px]`}
  >
    AKASHSR LABS
  </a>
</div>


{/* Centered GOALIFY */}
<div className="w-1/3 flex justify-center">
  <Link to={user ? "/" : "/login"}>
    <button
      className={`text-2xl md:text-3xl px-4 py-2 rounded-lg font-extrabold cursor-pointer ${
        theme === "light" ? "text-gray-800" : "text-white"
      }`}
    >
      GOALIFY
    </button>
  </Link>
</div>

{/* Right-side Buttons */}
<div className="w-1/3 flex justify-end items-center space-x-2 md:space-x-3">
  <button
    onClick={handleImageClick}
    className={`${
      theme === "light" ? "hover:bg-gray-300" : "hover:bg-gray-500"
    } hover:bg-opacity-30 p-1 rounded-full transition`}
  >
    <img
      src={
        theme === "light"
          ? "/assets/icons/light-mode.png"
          : "/assets/icons/night-mode.png"
      }
      alt="Toggle Theme"
      className="w-5 h-5 md:w-7 md:h-7 object-contain cursor-pointer"
    />
  </button>

    {user ? (
      <button
        onClick={handleLogout}
        className="bg-red-600 text-white font-bold text-xs md:text-sm px-3 md:px-4 py-1.5 md:py-2 rounded-lg hover:bg-red-700"
      >
        Logout
      </button>
    ) : (
      <>
        <Link to="/register">
          <button className="bg-green-600 text-white font-bold text-xs md:text-sm px-3 md:px-4 py-1.5 md:py-2 rounded-lg hover:bg-green-700">
            Signup
          </button>
        </Link>
      </>
    )}
  </div>
</header>

        {/* Main Content */}
        <main
          className={`pt-1 ${
            theme === "light" ? "bg-gray-100" : "bg-gray-800"
          } transition-colors duration-300`}
        >
          <Routes>
            <Route
              path="/"
              element={
                user ? <Dashboard user={user} /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/login"
              element={
                !user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />
              }
            />
            <Route path="/register" element={<Signup />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
//Change 2