require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const otpRoutes = require("./routes/otpRoutes");

const app = express();

app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.error(`CORS blocked for origin: ${origin}`);
        callback(new Error(`Not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/otp", otpRoutes);

// protected test route
app.get("/api/protected", require("./middleware/auth"), (req, res) => {
  res.json({ message: "You are authorized", user: req.user });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Optional: Enable or disable strictQuery (Mongoose 7+ defaults to true)
if (typeof mongoose.set === "function") {
  // If you prefer the old behaviour, set false. Otherwise omit it.
  mongoose.set("strictQuery", true);
}

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Mongo connected");

    const server = app.listen(PORT, () => {
      console.log("Server running on", PORT);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(
        `\n${signal} received — closing server and MongoDB connection...`
      );
      server.close(async () => {
        try {
          await mongoose.disconnect();
          console.log("Mongo disconnected");
          process.exit(0);
        } catch (err) {
          console.error("Error during Mongo disconnect", err);
          process.exit(1);
        }
      });

      // Force exit after 10s
      setTimeout(() => {
        console.error("Forcing shutdown");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("Mongo connect error", err);
    process.exit(1);
  }
}

start();
