import mongoose from "mongoose";

const submissionRequirementSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    description: String,
    fileType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tag",
      required: [true, "File type is required."],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "SubmissionRequirement",
  submissionRequirementSchema
);