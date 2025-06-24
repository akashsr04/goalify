import { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
import { ThemeContext } from "./ThemeContext";

export default function Login({ onLogin }) {
  const { theme } = useContext(ThemeContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/users/login`, {
        email,
        password,
      });

      setSuccess("Login successful!");
      setError("");

      const token = res.data.token;
      localStorage.setItem("token", token);
      const decodedUser = jwtDecode(token);
      onLogin(decodedUser);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      setSuccess("");
    }
  };

  return (
    <div className={`flex items-center justify-center min-h-screen px-4 transition-colors duration-300 
      ${theme === "light" ? "bg-gray-100" : "bg-gray-800"}`}>
      <div className={`w-full max-w-sm p-8 rounded-xl shadow-md transition-colors duration-300
        ${theme === "light" ? "bg-white text-gray-800" : "bg-gray-700 text-gray-200"}`}>
        <h2 className="text-2xl font-bold text-center mb-6">Login to Goalify</h2>
        {error && <div className="text-red-500 mb-4 text-center">{error}</div>}
        {success && <div className="text-green-500 mb-4 text-center">{success}</div>}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">Email or Username</label>
            <input
              type="text"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
