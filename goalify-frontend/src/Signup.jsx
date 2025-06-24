import { useState, useContext } from "react";
import axios from "axios";
import { ThemeContext } from "./ThemeContext";

export default function Signup() {
  const { theme } = useContext(ThemeContext);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    otp: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/users/register`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      setMessage(res.data.message || "OTP sent to your email.");
      setStep(2);
    } catch (err) {
      console.error("Register error:", err);
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/users/verify`, {
        email: formData.email,
        otp: formData.otp,
      });
      setMessage(res.data.message || "User registered successfully!");
      setStep(3);
    } catch (err) {
      console.error("Verify error:", err);
      setError(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className={`flex items-center justify-center min-h-screen px-4 transition-colors duration-300 
      ${theme === "light" ? "bg-gray-100" : "bg-gray-800"}`}>
      <div className={`w-full max-w-sm p-8 rounded-xl shadow-md transition-colors duration-300
        ${theme === "light" ? "bg-white text-gray-800" : "bg-gray-700 text-gray-200"}`}>
        <h2 className="text-2xl font-bold text-center mb-6">Signup for Goalify</h2>

        {message && <div className="text-green-500 mb-4 text-center">{message}</div>}
        {error && <div className="text-red-500 mb-4 text-center">{error}</div>}

        {step === 1 && (
          <form onSubmit={handleRegister} className="space-y-5">
            <input
              name="username"
              type="text"
              placeholder="Username"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={formData.username}
              onChange={handleChange}
              required
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
            >
              Send OTP
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerify} className="space-y-5">
            <input
              name="otp"
              type="text"
              placeholder="Enter OTP"
              className="w-full px-4 py-2 border rounded-lg bg-transparent"
              value={formData.otp}
              onChange={handleChange}
              required
            />
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
            >
              Verify OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center text-green-500 font-medium">
            🎉 Signup successful! You can now{" "}
            <a href="/login" className="text-blue-400 underline">Login</a>.
          </div>
        )}
      </div>
    </div>
  );
}
