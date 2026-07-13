import mongoose from "mongoose";
import LevelStatus from "./levelStatus.model.js";

const levelAttemptSchema = new mongoose.Schema(
  {
    levelStatus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LevelStatus",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

levelAttemptSchema.pre("save", async function (next) {
  if (!this.isNew || this.LevelStatus) {
    return next();
  }

  const pendingStatus = await LevelStatus.findOne({
    systemName: "pending",
  });

  if (!pendingStatus) {
    return next(new Error("pending LevelStatus not found."));
  }

  this.LevelStatus = pendingStatus._id;
  next();
});

export default mongoose.model("LevelAttempt", levelAttemptSchema);