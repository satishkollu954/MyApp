import React from "react";
import { Routes, Route, Link } from "react-router-dom";

import { Home } from "./pages/Home";
import { Register } from "./pages/Register";
import { Login } from "./pages/Login";
import { UserDashboard } from "./pages/UserDashboard";
import { ForgetPassword } from "./pages/ForgetPassword";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="max-w-4xl mx-auto px-4 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/forgot-password" element={<ForgetPassword />} />
          {/* add protected routes later here */}
        </Routes>
      </main>
    </div>
  );
}
