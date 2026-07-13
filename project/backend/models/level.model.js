import mongoose from "mongoose";
import LevelStatus from "./levelStatus.model.js";

const levelSchema = new mongoose.Schema({
  name: String,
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

const Level = mongoose.model("Level", levelSchema);
export default Level;