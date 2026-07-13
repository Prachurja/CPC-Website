import mongoose from "mongoose";

const levelSubmissionSchema = new mongoose.Schema(
  {
    submissionRequirement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubmissionRequirement",
      required: [true, "Submission requirement is required."],
    },
    attachment: {
      type: {
        url: {
          type: String,
          required: [true, "Attachment URL is required."],
        },
        publicId: {
          type: String,
          required: [true, "Attachment public ID is required."],
        },
      },
      required: [true, "Attachment is required."],
    },
    levelAttempt: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LevelAttempt",
      required: [true, "Level attempt is required."],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("LevelSubmission", levelSubmissionSchema);