import mongoose from "mongoose";

const { Schema } = mongoose;

const levelProgressSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    level: {
      type: Schema.Types.ObjectId,
      ref: "Level",
      required: [true, "Level is required"],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    earnedPoints: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

levelProgressSchema.index({ user: 1, level: 1 }, { unique: true });

const LevelProgress = mongoose.model("LevelProgress", levelProgressSchema);

export default LevelProgress;