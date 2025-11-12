// src/pages/FitFusionSellerForgetPassword.jsx
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export function ForgetPassword() {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const navigate = useNavigate();
  const [isOtpLoading, setIsOtpLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email.");
      return;
    }

    setIsOtpLoading(true);

    try {
      await axios.post(`http://localhost:5000/api/otp/send-otp`, {
        email: email,
      });
      toast.success("OTP sent to your email.");
      setOtpSent(true);
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error("Failed to send OTP.");
    } finally {
      setIsOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the OTP");
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/otp/verify-otp`, {
        email: email,
        otp: otp,
      });

      toast.success("OTP verified!");
      setOtpVerified(true);
    } catch (error) {
      toast.error("Invalid or expired OTP.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otpVerified) {
      toast.error("Please verify the OTP first.");
      return;
    }

    if (!newPassword) {
      toast.error("Please enter a new password.");
      return;
    }

    try {
      const res = await axios.post(
        `http://localhost:5000/api/auth/reset-password`,
        {
          email: email,
          newPassword: newPassword,
        }
      );
      console.log("Response from resetPassword:", res.data);
      if (res.data) {
        toast.success("Password updated successfully.");
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        toast.error("Invalid OTP or something went wrong.");
      }
    } catch (error) {
      toast.error("Failed to update password.");
    }
  };

  const isEmailValid = (mail) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <ToastContainer position="top-right" autoClose={1500} hideProgressBar />
      <div className="w-full max-w-md bg-white rounded-xl shadow-md p-6">
        <h4 className="text-center text-lg font-semibold mb-4">
          Forgot Password
        </h4>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Send OTP */}
          {!otpVerified && (
            <div className="flex gap-2">
              <button
                className={`flex-1 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white ${
                  isOtpLoading || otpSent || !email || !isEmailValid(email)
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-yellow-500 hover:bg-yellow-600"
                }`}
                onClick={handleSendOtp}
                disabled={
                  isOtpLoading || otpSent || !email || !isEmailValid(email)
                }
              >
                {isOtpLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      ></path>
                    </svg>
                    {otpSent ? "OTP Sent" : "Sending..."}
                  </>
                ) : otpSent ? (
                  "OTP Sent"
                ) : (
                  "Send OTP"
                )}
              </button>
            </div>
          )}

          {/* OTP Verification */}
          {otpSent && !otpVerified && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter OTP
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  inputMode="numeric"
                />
                <button
                  type="button"
                  className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-white ${
                    isOtpLoading || !otp
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                  onClick={handleVerifyOtp}
                  disabled={isOtpLoading || !otp}
                >
                  {isOtpLoading ? (
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      ></path>
                    </svg>
                  ) : null}
                  Verify
                </button>
              </div>
            </div>
          )}

          {/* OTP Verified badge */}
          {otpVerified && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                <svg
                  className="mr-2 h-4 w-4 text-green-700"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414L8.414 15 5 11.586a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l9-9a1 1 0 00-1.414-1.414L8.414 17.586 6.414 15.586 16.707 5.293z"
                    clipRule="evenodd"
                  />
                </svg>
                OTP Verified
              </span>
            </div>
          )}

          {/* New Password */}
          {otpVerified && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          )}

          {/* Submit */}
          <div>
            <button
              type="submit"
              className={`w-full rounded-md px-4 py-2 text-sm font-medium text-white ${
                !otpVerified
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
              disabled={!otpVerified}
            >
              Reset Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgetPassword;
