import mongoose from "mongoose";
import LevelStatus from "./levelStatus.model.js";

const levelSchema = new mongoose.Schema({
  name: String,
  status: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LevelStatus",
    required: true,
  },
  thumbnail: {
    url: String,
    publicId: String,
    format: String,
  },
  content: {
    url: String,
    publicId: String,
    format: String,
    fileType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FileType"
    },
  },
  submissionRequirements: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubmissionRequirement" }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

levelSchema.pre("save", async function (next) {
  const pendingStatus = await LevelStatus.findOne({ name: "pending" });
  this.status = pendingStatus._id;

  next();
});

const Level = mongoose.model("Level", levelSchema);
export default Level;