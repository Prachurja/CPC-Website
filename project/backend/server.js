import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

import authRouter from "./routers/auth.router.js";
import errorHandler from "./middleware/errorHandler.middleware.js";

import cors from 'cors';
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:5173', // your Vite frontend URL
  credentials: true,               // required if you're sending cookies (JWT httpOnly)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

app.use(cookieParser())

app.use("/auth", authRouter);

app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Listening at http://localhost:${PORT}`);
  });
};

startServer();