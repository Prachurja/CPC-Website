import mongoose from "mongoose";

const levelSchema = new mongoose.Schema({
  tutorial: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tutorial",
    required: [true, "Tutorial is required"],
  },
  name: String,
  content: [
    {
      url: String,
      publicId: String,
      format: String,
      fileType: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tag"
      },
    },
  ],
  currentFileType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tag"
  },
  submissionRequirements: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubmissionRequirement" }],
  maxPoints: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const Level = mongoose.model("Level", levelSchema);
export default Level;