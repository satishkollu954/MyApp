// src/pages/RegisterFormikEmailOtp.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

export function Register() {
  const navigate = useNavigate();
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otp, setOtp] = useState("");

  // async email-uniqueness check (on blur)
  async function checkEmailUnique(email) {
    if (!email) return true;
    try {
      const res = await fetch("http://localhost:5000/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 200) {
        const data = await res.json();
        if (typeof data.available === "boolean") return data.available;
        return true;
      } else if (res.status === 409) {
        return false;
      } else {
        return true;
      }
    } catch {
      return true;
    }
  }

  const SignupSchema = Yup.object().shape({
    firstname: Yup.string().trim().required("First name is required"),
    lastname: Yup.string().trim().required("Last name is required"),
    email: Yup.string()
      .lowercase()
      .trim()
      .email("Invalid email")
      .required("Email is required"),
    phone: Yup.string()
      .required("Phone is required")
      .matches(/^[0-9]{10}$/, "Phone must be exactly 10 digits"),
    password: Yup.string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Please confirm your password"),
  });

  // Send OTP to email (note: email payload)
  async function handleSendOtp(email, setFieldError) {
    setOtpLoading(true);
    setGlobalError("");
    try {
      const res = await fetch("http://localhost:5000/api/otp/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setOtpLoading(false);

      if (!res.ok) {
        // show specific field error if server responds
        if (data?.message) {
          if (/email/i.test(data.message)) {
            setFieldError("email", data.message);
          } else {
            setGlobalError(data.message);
          }
        } else {
          setGlobalError("Failed to send OTP");
        }
        return;
      }

      // success: hide send button, show otp input/verify
      setOtpSent(true);
      setOtp(""); // clear any previous otp
    } catch (err) {
      setOtpLoading(false);
      setGlobalError("Network error when sending OTP");
    }
  }

  // Verify OTP for email
  async function handleVerifyOtp(email, otpValue, setFieldError) {
    setOtpLoading(true);
    setGlobalError("");
    try {
      const res = await fetch("http://localhost:5000/api/otp/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpValue }),
      });
      const data = await res.json();
      setOtpLoading(false);

      if (!res.ok) {
        if (data?.message) {
          setGlobalError(data.message);
        } else {
          setGlobalError("OTP verification failed");
        }
        return;
      }

      // success: mark verified and hide otp input
      setOtpVerified(true);
      setOtp(""); // clear for safety
    } catch (err) {
      setOtpLoading(false);
      setGlobalError("Network error when verifying OTP");
    }
  }

  // quick local email validation so Send OTP button enables responsively
  function isEmailLocallyValid(email) {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 sm:p-10">
        <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">
          Create your account
        </h2>

        {globalError && (
          <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-2 rounded">
            {globalError}
          </div>
        )}

        <Formik
          initialValues={{
            firstname: "",
            lastname: "",
            email: "",
            password: "",
            confirmPassword: "",
            phone: "",
          }}
          validationSchema={SignupSchema}
          validateOnBlur={true}
          onSubmit={async (values, { setSubmitting, setFieldError }) => {
            setGlobalError("");
            setLoading(true);
            setSubmitting(true);

            // final email uniqueness guard before sending register
            const unique = await checkEmailUnique(values.email);
            if (!unique) {
              setFieldError("email", "Email already in use");
              setLoading(false);
              setSubmitting(false);
              return;
            }

            // Optional: enforce OTP verification before registration
            // if (!otpVerified) {
            //   setGlobalError("Please verify your email using OTP before registering.");
            //   setLoading(false);
            //   setSubmitting(false);
            //   return;
            // }

            try {
              const payload = {
                firstname: values.firstname.trim(),
                lastname: values.lastname.trim(),
                email: values.email.trim(),
                password: values.password,
                phone: values.phone,
              };

              const res = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload),
                }
              );

              const data = await res.json();
              setLoading(false);
              setSubmitting(false);

              if (!res.ok) {
                if (data?.errors) {
                  data.errors.forEach((err) => {
                    if (err.param && err.msg) setFieldError(err.param, err.msg);
                  });
                } else if (data?.message) {
                  if (
                    /duplicate|unique|already exists|already in use/i.test(
                      data.message
                    )
                  ) {
                    setFieldError("email", "Email already in use");
                  } else {
                    setGlobalError(data.message);
                  }
                } else {
                  setGlobalError("Registration failed");
                }
                return;
              }

              // success: navigate to login
              navigate("/login", { replace: true });
            } catch (err) {
              setLoading(false);
              setSubmitting(false);
              setGlobalError("Network error");
            }
          }}
        >
          {({
            values,
            errors,
            touched,
            handleBlur,
            setFieldValue,
            isSubmitting,
            validateField,
            setFieldError,
          }) => (
            <Form className="space-y-6">
              {/* Row 1: First + Last */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstname"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    First name
                  </label>
                  <Field
                    id="firstname"
                    name="firstname"
                    placeholder="John"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.firstname && touched.firstname
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />
                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="firstname" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lastname"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    Last name
                  </label>
                  <Field
                    id="lastname"
                    name="lastname"
                    placeholder="Doe"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.lastname && touched.lastname
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />
                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="lastname" />
                  </div>
                </div>
              </div>

              {/* Row 2: Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-1">
                  <label
                    htmlFor="email"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    Email
                  </label>

                  <Field
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    onBlur={async (e) => {
                      handleBlur(e);
                      // run Yup validation for email
                      await validateField("email");
                      // do async uniqueness check
                      const available = await checkEmailUnique(e.target.value);
                      if (!available) {
                        setFieldError("email", "Email already in use");
                      }
                    }}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.email && touched.email
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />

                  {/* Show Send OTP button only when otp NOT yet sent */}
                  {!otpSent && (
                    <button
                      type="button"
                      onClick={() => handleSendOtp(values.email, setFieldError)}
                      disabled={
                        otpLoading || !isEmailLocallyValid(values.email)
                      }
                      className={`py-2 px-3 mt-2 rounded-lg text-white text-sm ${
                        otpLoading
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700"
                      }`}
                    >
                      {otpLoading ? "Sending..." : "Send OTP"}
                    </button>
                  )}

                  {/* If otpSent (but not verified) show small helper text */}
                  {otpSent && !otpVerified && (
                    <div className="mt-2 text-sm text-green-600">
                      OTP sent to your email.
                    </div>
                  )}

                  {/* If verified show success message */}
                  {otpVerified && (
                    <div className="mt-2 text-sm text-green-700 font-medium">
                      Email verified ✓
                    </div>
                  )}

                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="email" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    inputMode="numeric"
                    value={values.phone}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10);
                      setFieldValue("phone", digits);
                    }}
                    onBlur={handleBlur}
                    placeholder="1234567890"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.phone && touched.phone
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />
                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="phone" />
                  </div>

                  {/* OTP area: show input + Verify button only after otp is sent and not yet verified */}
                  <div className="flex gap-2 mt-2 items-center">
                    {otpSent && !otpVerified && (
                      <>
                        <input
                          value={otp}
                          onChange={(e) => {
                            const val = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 6);
                            setOtp(val);
                          }}
                          placeholder="Enter OTP"
                          className="px-3 py-2 border rounded-lg w-32 focus:outline-none"
                          inputMode="numeric"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleVerifyOtp(values.email, otp, setFieldError)
                          }
                          disabled={otpLoading || !otp || otp.length < 3}
                          className={`py-2 px-3 rounded-lg text-white text-sm ${
                            otpLoading
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-blue-600 hover:bg-blue-700"
                          }`}
                        >
                          {otpLoading ? "Verifying..." : "Verify"}
                        </button>
                      </>
                    )}

                    {/* After verification show Verified badge (hide input) */}
                    {otpVerified && (
                      <div className="py-2 px-3 rounded-lg text-white text-sm bg-green-500">
                        Verified
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Passwords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="password"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    Password
                  </label>
                  <Field
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.password && touched.password
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />
                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="password" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-gray-700 font-medium mb-1"
                  >
                    Confirm password
                  </label>
                  <Field
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none ${
                      errors.confirmPassword && touched.confirmPassword
                        ? "border-red-400"
                        : "border-gray-300"
                    }`}
                  />
                  <div className="text-red-500 text-sm mt-1">
                    <ErrorMessage name="confirmPassword" />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div>
                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className={`w-full py-3 text-white font-medium rounded-lg transition-all ${
                    isSubmitting || loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isSubmitting || loading
                    ? "Registering..."
                    : "Create account"}
                </button>
              </div>

              <Link
                to="/login"
                className="text-blue-600 hover:underline block text-center"
              >
                <span className="text-gray-600">
                  {" "}
                  Already have an account?{" "}
                </span>
                <span className="font-medium"> Login here</span>
              </Link>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default Register;
