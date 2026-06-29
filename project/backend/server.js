import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

import authRouter from "./routers/auth.router.js";
import usersRouter from "./routers/users.router.js";
import errorHandler from "./middleware/errorHandler.middleware.js";

import cors from 'cors';
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
import levelStatusSeed from "./seed/levelStatus.seed.js";
import fileTypeSeed from "./seed/fileType.seed.js";

app.use(cors({
  origin: 'http://localhost:5173', // your Vite frontend URL
  credentials: true,               // required if you're sending cookies (JWT httpOnly)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

const connectDb = async () => {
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
app.use("/users", usersRouter);

app.use(errorHandler);

const startServer = async () => {
  await connectDb();
  await levelStatusSeed();
  await fileTypeSeed();

  app.listen(PORT, () => {
    console.log(`Listening at http://localhost:${PORT}`);
  });
};

startServer();