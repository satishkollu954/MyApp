import React from "react";
import { Link } from "react-router-dom";

export function Home() {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-semibold mb-4">Welcome to MyApp</h1>
      <p className="mb-6">Use the links below to register or login.</p>
      <div className="flex justify-center gap-4">
        <Link
          to="/register"
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Register
        </Link>
        <Link to="/login" className="px-4 py-2 bg-green-600 text-white rounded">
          Login
        </Link>
      </div>
    </div>
  );
}
