import mongoose from "mongoose";

const submissionRequirementSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
    },
    fileType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FileType",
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