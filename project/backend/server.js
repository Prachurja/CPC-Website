import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

import authRouter from "./routers/auth.router.js";
import usersRouter from "./routers/users.router.js";
import levelsRouter from "./routers/levels.router.js"
import tutorialsRouter from "./routers/tutorials.router.js";
import tagsRouter from "./routers/tags.router.js"
import submissionRequirementsRouter from "./routers/submissionRequirements.router.js"
import levelSubmissionsRouter from "./routers/levelSubmissions.router.js"
import errorHandler from "./middleware/errorHandler.middleware.js";
import "./models/index.js";

import cors from 'cors';
import cookieParser from "cookie-parser";

import levelStatusSeed from "./seeds/levelStatus.seed.js";
import fileTypeSeed from "./seeds/fileType.seed.js";
import tutorialTypeSeed from "./seeds/tutorialType.seed.js";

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
app.use("/levels", levelsRouter);
app.use("/tutorials", tutorialsRouter);
app.use("/tags", tagsRouter)
app.use("/submission-requirements", submissionRequirementsRouter)
app.use("/level-submissions", levelSubmissionsRouter)

app.use(errorHandler);

const startServer = async () => {
  await connectDb();
  await fileTypeSeed();
  await levelStatusSeed();
  await tutorialTypeSeed();

  app.listen(PORT, () => {
    console.log(`Listening at http://localhost:${PORT}`);
  });
};

startServer();